"""End-to-end checks for the disposable HTTPS listener, staff verifier and event sink."""
import http.client
import json
from html.parser import HTMLParser
from pathlib import Path
import re
import socket
import ssl
import subprocess
import time
from urllib.parse import parse_qs, urlencode, urlsplit

from aggregate import Usage, verify_active
from csp import HEADER, check_headers, sample
from fixtures import AUTHENTICATION

HOST = "tea.example.test"
ORIGIN = "https://" + HOST


class Document(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.markers = []
        self.styles = []
        self.assets = []
        self.feed(body.decode())
        assert len(self.markers) == 1
        self.nonce, = self.markers
        assert self.nonce and self.styles and all(value == self.nonce for value in self.styles)
        assert self.nonce.encode() not in body.split(b'id="__NEXT_DATA__"')[-1]

    def handle_starttag(self, tag, attrs):
        fields = dict(attrs)
        assert "style" not in fields
        if tag == "noscript" and "data-n-css" in fields:
            self.markers.append(fields["data-n-css"])
        if tag == "style":
            self.styles.append(fields.get("nonce"))
        if tag == "link" and fields.get("rel") == "stylesheet":
            self.assets.append(fields["href"])


class Edge:
    def __init__(self, candidate):
        self.candidate = candidate
        self.tls = ssl.create_default_context(cafile=str(candidate.folder / "TLS_CERT"))

    def request(self, path, status, *, secure=True, headers=None, form=None,
                observation=None):
        port = self.candidate.config["HTTPS_PORT" if secure else "HTTP_PORT"]
        conn = http.client.HTTPConnection(HOST, timeout=10)
        sock = socket.create_connection(("127.0.0.1", port), timeout=10)
        conn.sock = self.tls.wrap_socket(sock, server_hostname=HOST) if secure else sock
        request = {"Host": HOST, "X-Forwarded-Proto": "http", "X-Forwarded-Host": "invalid.test",
                   "X-Forwarded-For": "192.0.2.1", "X-Tea-Staff": "1",
                   "X-Request-ID": "fixture-untrusted-id", **(headers or {})}
        try:
            if form is None:
                conn.request("GET", path, headers=request)
            else:
                request["Content-Type"] = "application/x-www-form-urlencoded"
                conn.request("POST", path, urlencode(form), request)
            res = conn.getresponse()
            body = res.read()
            allowed = status if isinstance(status, tuple) else (status,)
            assert res.status in allowed, (path.split("/")[1], res.status, status)
            assert not res.getheader("X-Tea-Outcome")
            if observation:
                usage, interval = observation
                assert secure and "no-store" in res.getheader("Cache-Control", "")
                usage.observe(interval, path, "GET" if form is None else "POST", res.status)
            return res.headers, body
        finally:
            conn.close()

    def browser_headers(self, mode="report-only"):
        for path, status, tls in [
            ("/", 200, True), ("/collection", 308, False), ("/unknown-page", 404, True),
            ("/share/fixture", 200, True), ("/share/fixture", 308, False),
        ]:
            spoof = sample()
            headers, body = self.request(path + "?csp=off", status, secure=tls, headers={
                HEADER: spoof, "X-Tea-CSP-Mode": "off", "Cookie": "CSP_MODE=off",
                "Content-Security-Policy": "default-src *",
                "Content-Security-Policy-Report-Only": "default-src *",
            })
            document = Document(body) if tls else None
            nonce = document.nonce if document else None
            assert nonce != spoof
            check_headers(headers, mode, nonce, path.startswith("/share/"))
            if path == "/":
                asset, _ = self.request(document.assets[0], 200)
                check_headers(asset, mode)
                assert "immutable" in asset["Cache-Control"]

    def basic(self):
        self.browser_headers()
        headers, _ = self.request("/collection", 308, secure=False)
        assert headers["Location"] == ORIGIN + "/collection"
        for secure in (True, False):
            self.request("/", 421, secure=secure, headers={"Host": "another.example.test"})
        self.request("/", 200)
        for version in ("v1", "v2"):
            for endpoint in ("ready", "schema", "swagger", "redoc"):
                for suffix in ("", "/", "/nested?format=json"):
                    headers, _ = self.request(f"/api/{version}/{endpoint}{suffix}", 404)
                    assert "Location" not in headers and "no-store" in headers["Cache-Control"]
        path = "/api/v2/wheels/current/?cursor=fixture-cursor"
        headers, _ = self.request(path, 308, secure=False)
        assert headers["Location"] == ORIGIN + path
        assert headers.get_all("Cache-Control") == ["private, no-store"]
        for path in ("/api", "/api/v0/session/", "/api/v20/teas/", "/api/v3/wheels/current/"):
            headers, _ = self.request(path, 404)
            assert "Location" not in headers and "no-store" in headers["Cache-Control"]
        self.request("/api/v2/tastings/", 413, form={"notes": "x" * (2 * 1024 * 1024)})
        headers, body = self.request("/api/v2/session/", 200)
        assert "Secure" in headers["Set-Cookie"]
        assert "Cookie" in headers["Vary"] and "no-store" in headers["Cache-Control"]
        session = json.loads(body)
        csrf = session["csrf"]
        for provider, enabled in AUTHENTICATION.items():
            assert session["feature_flags"]["auth_" + provider] is enabled
            path = f"/accounts/{provider}/login/"
            headers, _ = self.request(path, 302 if enabled else 404, headers={
                "Cookie": "csrftoken=" + csrf, "Origin": ORIGIN,
            }, form={"csrfmiddlewaretoken": csrf, "next": "/"})
            callback = path + "callback/?code=fixture-code&state=bad"
            result, _ = self.request(callback, 302 if enabled else 404)
            if enabled:
                redirect = parse_qs(urlsplit(headers["Location"]).query)["redirect_uri"]
                assert redirect == [ORIGIN + path + "callback/"]
                cookies = headers.get_all("Set-Cookie")
                cookie = next(c for c in cookies if c.startswith("sessionid="))
                assert "Secure" in cookie and "HttpOnly" in cookie
                assert result["Location"] == "/?signin=retry"
            else:
                assert "Location" not in headers and "Location" not in result

    def session(self, user):
        code = f"""
from django.contrib.auth.models import User
from django.test import Client
client = Client()
client.force_login(User.objects.get(username='{user}'))
print(client.cookies['sessionid'].value)
"""
        value = self.candidate.compose("exec", "-T", "api", "python", "manage.py", "shell",
                                       "-v", "0", "-c", code).decode().strip()
        assert re.fullmatch("[a-z0-9]{32}", value)
        return "sessionid=" + value

    def admin(self):
        operator, owner = self.session("operator"), self.session("owner")
        for path in ("/admin", "/admin/", "/admin/login/", "/admin/tea/tasting/"):
            self.request(path, 403, headers={"Cookie": operator + "; tea_staff=fixture-denied"})
        admitted = "tea_staff=verified; "
        headers, _ = self.request("/admin/tea/tasting/", 302, headers={"Cookie": admitted + owner})
        assert headers["Location"].startswith("/admin/login/")
        self.request("/admin/tea/tasting/", 200, headers={"Cookie": admitted + operator})
        cookie = admitted + operator
        headers, body = self.request("/api/v2/session/", 200, headers={"Cookie": cookie})
        csrf = json.loads(body)["csrf"]
        cookie += "; csrftoken=" + csrf
        action = "/admin/tea/teatype/add/"
        self.request(action, 403, headers={"Cookie": cookie, "Origin": ORIGIN},
                     form={"name": "Fixture"})
        self.request(action, 302, headers={"Cookie": cookie, "Origin": ORIGIN},
                     form={"name": "Fixture", "csrfmiddlewaretoken": csrf, "_save": "Save"})
        assert self.candidate.sql("SELECT count(*) FROM tea_teatype WHERE name='Fixture'") == b"1"
        return operator, owner

    def resource_metadata(self, cookie):
        resource_id = int(self.candidate.sql("SELECT id FROM tea_tasting"))
        path = f"/api/v2/tastings/{resource_id}/"
        plain, body = self.request(path, 200, headers={"Cookie": cookie})
        compressed, other = self.request(path, 200, headers={
            "Cookie": cookie, "Accept-Encoding": "gzip, br",
        })
        assert body == other and json.loads(body)["id"] == resource_id
        for headers in (plain, compressed):
            assert not headers.get("Content-Encoding")
            assert re.fullmatch('"[a-f0-9]{64}"', headers["ETag"])
            assert headers["ETag"] == plain["ETag"]
            assert "no-transform" in headers["Cache-Control"]
            assert headers["Accept-Patch"] == "application/json"
        denied, problem = self.request(path, 403)
        assert not denied.get("ETag") and not denied.get("Location")
        assert json.loads(problem)["status"] == 403
        assert denied["Content-Type"].startswith("application/problem+json")
        time.sleep(4.1)

    def limits(self):
        usage = Usage()
        sample = (usage, "sample")
        token = self.candidate.sql("SELECT token FROM tea_sharelink").decode()
        public = "/api/v2/public/tastings/" + token + "/"
        headers, page = self.request("/share/" + token, 200,
                                     headers={"Referer": "https://example.test/fixture-referrer"})
        check_headers(headers, "report-only", Document(page).nonce, shared=True)
        for _ in range(3):
            headers, _ = self.request(public, 200, observation=sample)
            check_headers(headers, "report-only", shared=True)
        for version in ("v1", "v2"):
            self.request(f"/api/{version}/ready/", 404, observation=sample)
        self.request("/api/v2/session/", 200, observation=sample)
        self.request("/api/v2/teas/?cursor=fixture-cursor", 403, observation=sample)
        self.request("/api/v2/tastings/", 403, form={"notes": "fixture-private-notes"},
                     observation=sample)
        time.sleep(4.1)
        provider = next(name for name, enabled in AUTHENTICATION.items() if enabled)
        login = f"/accounts/{provider}/login/"
        routes = [(login, 405), (login + "callback/?error=access_denied", 302),
                  (public, 200), ("/api/v2/teas/", 403)]
        for path, status in routes:
            burst = (usage, "burst") if path.startswith("/api/") else None
            for index in range(4):
                self.request(path, status, headers={"X-Forwarded-For": f"192.0.2.{index}"},
                             observation=burst)
            if path.startswith("/api/"):
                # A changed query must still consume the same workload budget.
                denied, _ = self.request(path + "?cursor=fixture-cursor", 429, observation=burst)
                assert "no-store" in denied["Cache-Control"]
                if path == public:
                    check_headers(denied, "report-only", shared=True)
            self.request(path, 429, headers={"X-Forwarded-For": "192.0.2.4"},
                         observation=burst)
        # A second network peer can still use the same class immediately.
        self.candidate.compose("exec", "-T", "api", "python", "-c", """
import http.client, socket, ssl, sys
tls = ssl.create_default_context(cadata=sys.stdin.read())
c = http.client.HTTPConnection('tea.example.test')
c.sock = tls.wrap_socket(socket.create_connection(('gateway', 443), timeout=5),
                         server_hostname='tea.example.test')
c.request('GET', '/api/v2/teas/')
assert c.getresponse().status == 403
""", data=(self.candidate.folder / "TLS_CERT").read_bytes())
        self.request("/static/admin/css/base.css", 200)
        self.candidate.compose("exec", "-T", "api", "python", "-m", "config.probe")
        time.sleep(1.2)
        for path, status in routes:
            recovery = (usage, "recovery") if path.startswith("/api/") else None
            self.request(path, status, observation=recovery)
        rows = usage.rows()
        verify_active(rows)
        print("Synthetic HTTPS counts", json.dumps(rows, separators=(",", ":")), flush=True)
        return token

    def public_privacy(self, token):
        # Wait for the shared request budget after the throttle test.
        time.sleep(4.1)
        path = "/api/v2/public/tastings/" + token + "/"
        referrer = {"Referer": ORIGIN + "/share/fixture-referrer"}
        headers, _ = self.request(path, 308, secure=False, headers=referrer)
        check_headers(headers, "report-only", shared=True)
        for media in ("application/json", "application/vnd.tea-taster+json"):
            headers, body = self.request(path, 200, headers={**referrer, "Accept": media})
            check_headers(headers, "report-only", shared=True)
            assert "Accept" in headers["Vary"] and "Cookie" in headers["Vary"]
            assert b"fixture-private-notes" not in body and token.encode() not in body
        missing = "/api/v2/public/tastings/fixture-bearer/"
        headers, body = self.request(missing, 404, headers=referrer)
        check_headers(headers, "report-only", shared=True)
        assert b"fixture-bearer" not in body and b"fixture-referrer" not in body
        headers, _ = self.request(path, 406, headers={"Accept": "text/html", **referrer})
        check_headers(headers, "report-only", shared=True)


def reload_gateway(candidate):
    """Wait for all pre-fixture workers to retire on this disposable gateway."""
    assert candidate.name.startswith("tea-release-check-")
    assert candidate.config["BIND_IP"] == "127.0.0.1"
    # A reload only sends a signal. A new worker can answer one probe while
    # another connection still reaches an old worker without the fixture.
    candidate.compose("exec", "-T", "gateway", "sh", "-ec", """
        nginx -t
        previous=$(pgrep -f '^nginx: worker process')
        nginx -s reload
        for attempt in $(seq 1 100); do
            remaining=0
            for pid in $previous; do
                if [ -d "/proc/$pid" ]; then remaining=1; break; fi
            done
            if [ "$remaining" = 0 ]; then
                pgrep -f '^nginx: worker process' >/dev/null
                exit 0
            fi
            sleep 0.1
        done
        echo 'Gateway workers did not finish reloading' >&2
        exit 1
    """)


def verify_version_routes(candidate):
    """Test both gateway configs independently of installed Django routes."""
    assert candidate.name.startswith("tea-release-check-")
    assert candidate.config["BIND_IP"] == "127.0.0.1"
    fixture = Path(__file__).with_name("version_routes.py")
    development = (fixture.resolve().parents[2] / "gateway.conf").read_text()
    # The disposable gateway is removed after this exercise. Keep the
    # development listener internal and point only API traffic to the probe.
    candidate.compose("exec", "-T", "gateway", "sh", "-ec", """
        cd /etc/nginx/conf.d
        sed 's/listen 80;/listen 8088;/' >development.conf
        sed -i 's|http://api:8000|http://api:8001|g' development.conf default.conf
    """, data=development.encode())
    reload_gateway(candidate)
    result = candidate.compose("exec", "-T", "api", "python", "-c", fixture.read_text(),
                               data=(candidate.folder / "TLS_CERT").read_bytes())
    assert result.strip() == b"Version routing passed"
    print("Both gateways denied retired requests locally and forwarded v2 metadata", flush=True)


def events(candidate, private):
    logs = candidate.compose("logs", "--no-color", "--no-log-prefix", "gateway", "api", "web",
                             "db", "migrate", "provision").decode()
    for value in [*private, "fixture-code", "fixture-untrusted-id", "fixture-denied",
                  "fixture-private-notes", "fixture-bearer", "fixture-cursor", "tea_staff=", "/share/",
                  "fixture-session", "fixture-proof", "fixture-query", "fixture-referrer",
                  "/public/tastings/", "state=", "code="]:
        assert value not in logs, "Private data found in diagnostics"
    records = [json.loads(line) for line in logs.splitlines() if line.startswith('{"event":')]
    for event in records:
        assert set(event) == {"event", "class", "status", "request_id"}
        assert re.fullmatch("[0-9a-f]{32}", event["request_id"])
    assert len({r["request_id"] for r in records}) == len(records)
    assert any(r["event"] == "denied" and r["class"] == "admin" for r in records)
    assert any(r["event"] == "authentication_failed" and r["status"] == 302 for r in records)
    assert {r["class"] for r in records if r["event"] == "throttled"} == {
        "data", "callback", "login", "share"}
    assert sum(r["event"] == "server_error" and r["class"] == "share" for r in records) == 1


def exercise(candidate):
    edge = Edge(candidate)
    staff = candidate.name + "-staff"
    command = ["docker", "run", "--rm", "-d", "--name", staff,
               "--network", candidate.name + "_api", "--network-alias", "staff.example.test",
               "-v", f"{Path(__file__).with_name('staff.conf').resolve()}:/etc/nginx/conf.d/default.conf:ro"]
    for key in ("STAFF_KEY", "STAFF_CA"):
        command.extend(["-v", f"{candidate.folder / key}:/test/{key}:ro"])
    subprocess.run([*command, "nginx:alpine"], check=True, stdout=subprocess.DEVNULL)
    try:
        edge.basic()
        operator, owner = edge.admin()
        edge.resource_metadata(owner)
        token = edge.limits()
        edge.public_privacy(token)
    finally:
        subprocess.run(["docker", "rm", "-f", staff], check=True, stdout=subprocess.DEVNULL)
    edge.request("/admin/", 500, headers={"Cookie": "tea_staff=verified; " + operator})
    _, body = edge.request("/api/v2/session/", 200, headers={"Cookie": owner})
    assert json.loads(body)["user"]["role"] == "member"
    edge.request("/", 200)
    verify_version_routes(candidate)
    candidate.compose("stop", "web")
    time.sleep(1.2)
    error, _ = edge.request("/share/fixture-bearer", (502, 504))
    check_headers(error, "report-only", shared=True)
    events(candidate, [operator.split("=")[1], owner.split("=")[1], token,
                       (candidate.folder / "DJANGO_SECRET_KEY").read_text()])
    print("HTTPS, forwarded headers, staff policy, limits, recovery and local events passed")
