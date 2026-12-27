"""Run as an ephemeral upstream inside the isolated API container."""
import http.client
from http.server import BaseHTTPRequestHandler, HTTPServer
import socket
import ssl
import sys
import threading
import time

HOST = "tea.example.test"
QUERY = "?cursor=fixture-query%2B%2F%3D&name=Tea%20%26%20Tea&tag=a&tag=b"
PROOF = '"fixture-proof"'
LINK = '</api/v2/teas/?cursor=next>; rel="next"'


# Independent historical inventory. Do not derive it from surviving routes.
RETIRED = {
    "session": ("GET",),
    "logout": ("POST",),
    "wheels/current": ("GET",),
    "wheels/5": ("GET",),
    "tea-types": ("GET",),
    "teas": ("GET", "POST"),
    "teas/5": ("GET", "PATCH"),
    "tastings": ("GET", "POST"),
    "tastings/5": ("GET", "PATCH"),
    "tastings/5/share": ("GET", "POST", "PATCH", "DELETE"),
    "public/tastings/fixture-token": ("GET",),
    "tastings/5/trash": ("POST",),
    "tastings/5/restore": ("POST",),
    "trash": ("GET",),
    "trash/empty": ("POST",),
}


class Probe(BaseHTTPRequestHandler):
    forwarded = 0

    def parse_request(self):
        Probe.forwarded += 1
        return super().parse_request()

    def log_message(self, *args):
        pass

    def do_GET(self):
        self.send_response(200)
        self.send_header("Cache-Control", "private, no-store")
        self.send_header("Vary", "Cookie, Accept")
        self.send_header("ETag", PROOF)
        self.send_header("Link", LINK)
        self.end_headers()
        self.wfile.write(self.path.encode())

    def do_PATCH(self):
        ok = (
            self.headers.get("Host") == HOST
            and self.headers.get("If-Match") == PROOF
            and self.headers.get("X-CSRFToken") == "fixture-csrf"
            and self.headers.get("Accept") == "application/json, application/problem+json"
            and "sessionid=fixture-session" in self.headers.get("Cookie", "")
            and self.rfile.read(int(self.headers["Content-Length"])) == b"{}"
        )
        if ok:
            self.do_GET()
        else:
            self.send_error(400)


def request(tls, method, path, status, *, plain=False, retired=False):
    port = 443 if tls else (80 if plain else 8088)
    conn = http.client.HTTPConnection(HOST, timeout=5)
    sock = socket.create_connection(("gateway", port), timeout=5)
    conn.sock = tls.wrap_socket(sock, server_hostname=HOST) if tls else sock
    try:
        conn.request(method, path, b"{}" if method in ("PATCH", "POST", "PUT", "DELETE") else None, headers={
            "Content-Type": "application/json", "If-Match": PROOF,
            "Cookie": "sessionid=fixture-session", "X-CSRFToken": "fixture-csrf",
            "Accept": "application/json, application/problem+json",
        })
        result = conn.getresponse()
        assert result.status == status
        if status == 200:
            assert result.read() == path.encode()
            assert result.headers["ETag"] == PROOF and result.headers["Link"] == LINK
            assert result.headers["Vary"] == "Cookie, Accept"
            assert result.headers.get_all("Cache-Control") == ["private, no-store"]
        else:
            if retired:
                assert result.getheader("Content-Type") == "application/json"
                assert result.read() == (b"" if method == "HEAD" else b"{}")
            assert not result.getheader("Location")
            assert result.headers.get_all("Cache-Control") == ["private, no-store"]
    finally:
        conn.close()


def check_retired(tls):
    methods = ("GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE")
    assert len(RETIRED) == 15 and sum(map(len, RETIRED.values())) == 22
    assert all(set(previous) <= set(methods) for previous in RETIRED.values())
    before = Probe.forwarded
    for context, plain in ((None, False), (None, True), (tls, False)):
        for path in RETIRED:
            for method in methods:
                for suffix in ("", "/"):
                    target = "/api/v1/" + path + suffix + QUERY
                    request(context, method, target, 404, plain=plain, retired=True)
    assert Probe.forwarded == before


def main():
    tls = ssl.create_default_context(cadata=sys.stdin.read())
    with HTTPServer(("", 8001), Probe) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        for _ in range(50):
            try:
                with socket.create_connection(("gateway", 8088), timeout=1):
                    break
            except OSError:
                time.sleep(0.1)
        check_retired(tls)
        for context in (None, tls):
            for resource in ("wheels/current/", "wheels/5/"):
                request(context, "GET", "/api/v2/" + resource + QUERY, 200)
            request(context, "PATCH", "/api/v2/tastings/5/" + QUERY, 200)
            for version in ("v1", "v2"):
                base = "/api/" + version + "/"
                for reserved in ("ready", "schema", "swagger", "redoc"):
                    status = 200 if not context and version == "v1" else 404
                    request(context, "GET", base + reserved + "/", status)
            for path in ("/api/v3/wheels/current/", "/api/v20/session/", "/api/wheels/"):
                request(context, "GET", path, 404)
        server.shutdown()
    print("Version routing passed")


if __name__ == "__main__":
    main()
