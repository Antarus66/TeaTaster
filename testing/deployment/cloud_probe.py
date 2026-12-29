"""Inside the isolated cloud-smoke network. Only synthetic requests."""

from http.client import HTTPConnection
import json
import sys
import time

from config.social import PRODUCTION_PROVIDERS, PROVIDERS

HOST = "tea.demo.cs.amazonlightsail.com"
GATE = {
    "Host": HOST,
    "X-Tea-Origin": "b" * 64,
    "X-Tea-Deployment": "a" * 64,
    "X-Tea-Viewer": "192.0.2.10",
    "CloudFront-Forwarded-Proto": "https",
}
VENDOR = "application/vnd.tea-taster+json"


def request(path, status, *, method="GET", headers=None, raw=False, data=None):
    connection = HTTPConnection("127.0.0.1", 8080, timeout=15)
    try:
        outgoing = {**({} if raw else GATE), **(headers or {})}
        connection.request(method, path, headers=outgoing, body=data)
        response = connection.getresponse()
        body = response.read()
        assert response.status == status, (path, response.status, status)
        if path.startswith(("/api/", "/share/")) or status in (403, 429):
            assert "no-store" in response.headers.get("Cache-Control", "")
        return response.headers, body
    finally:
        connection.close()


def wait(path, expected):
    for _ in range(60):
        try:
            return request(path, expected, raw=path == "/healthz")
        except (OSError, AssertionError):
            time.sleep(0.1)
    raise RuntimeError("Gateway failed local readiness")


def active():
    wait("/", 200)
    for forged in (
        {"Host": HOST}, {"Host": "tea.example.test"}, {"Host": "other.example.test"},
        {**GATE, "Host": "other.example.test"}, {**GATE, "X-Tea-Origin": "c" * 64},
        {**GATE, "X-Tea-Deployment": "d" * 64}, {**GATE, "X-Tea-Viewer": "not-an-address"},
        {**GATE, "CloudFront-Forwarded-Proto": "unknown"},
    ):
        request("/api/v2/session/", 403, raw=True, headers=forged)
    request("/healthz?unexpected=1", 403, raw=True)
    request("/healthz", 403, method="POST", raw=True)
    for proto in ("http", "https"):
        for path in ("/api/v1", "/api/v1/", "/api/v1/logout", "/api/v1/ready/"):
            for method in ("GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE"):
                response, _ = request(path, 404, method=method,
                                      headers={"CloudFront-Forwarded-Proto": proto})
                assert "Location" not in response
    for private in ("ready", "schema", "swagger", "redoc"):
        request("/api/v2/" + private + "/", 404)
    redirected, _ = request("/collection?first=1", 308, headers={"CloudFront-Forwarded-Proto": "http"})
    assert redirected["Location"] == "https://tea.example.test/collection?first=1"
    request("/admin/users/", 403, headers={"X-Tea-Staff": "1"})
    # The isolated namespace has no staff verifier. A cookie alone never admits staff.
    request("/admin/", 500, headers={"Cookie": "tea_staff=fixture-private"})
    request("/_staff", 404)
    spoofed = {
        "X-Tea-Staff": "1", "X-Forwarded-Proto": "http", "X-Forwarded-For": "203.0.113.1",
        "X-Real-IP": "203.0.113.2", "Forwarded": "for=203.0.113.3",
        "Cookie": "sessionid=fixture-private; tea_staff=fixture-private; "
                  "__Host-tea_tester=fixture-private; csrftoken=fixture-token",
    }
    for media in ("application/json", VENDOR):
        headers, body = request("/api/v2/session/", 200, headers={**spoofed, "Accept": media})
        assert headers["Content-Type"] == media
        assert headers["ETag"] == '"proof"' and "rel=" in headers["Link"]
        assert headers["Vary"] == "Cookie, Accept" and "Secure" in headers["Set-Cookie"]
        decoded = json.loads(body)
        if media == VENDOR:
            target = decoded["_links"]["current-wheel"]["href"]
            assert target == "/api/v2/wheels/current/"
            request(target, 200, headers={"Accept": media})
            decoded = decoded["data"]
        assert decoded["user"] is None
    headers, body = request("/api/v2/tastings/7/", 412, method="PATCH")
    assert headers["Content-Type"] == "application/problem+json"
    assert headers["Retry-After"] == "5" and json.loads(body)["status"] == 412
    headers, body = request(
        "/api/v2/tastings/7/?before=a%2Bb&repeat=1&repeat=2", 204, method="PATCH",
        headers={**spoofed, "If-Match": '"proof"', "X-CSRFToken": "fixture-token",
                 "Origin": "https://tea.example.test", "Content-Type": "application/json"},
        data=b"{}",
    )
    assert body == b""
    for provider in PROVIDERS:
        path = f"/accounts/{provider}/login/"
        enabled = provider in PRODUCTION_PROVIDERS
        callback, _ = request(path + "callback/?code=fixture-private", 302 if enabled else 404)
        if enabled:
            assert callback["Location"] == "https://tea.example.test/new-degustation"
        else:
            login, _ = request(path, 404, method="POST")
            assert "Location" not in callback and "Location" not in login
    share, _ = request("/share/fixture-private", 200)
    assert share["Referrer-Policy"] == "no-referrer" and share["X-Robots-Tag"] == "noindex"
    assert "nonce-" in " ".join(share.get_all("Content-Security-Policy"))
    assert not share.get("X-Tea-Style-Nonce")
    login = f"/accounts/{PRODUCTION_PROVIDERS[0]}/login/"
    for path, code in (
        ("/api/v2/teas/", 200), ("/api/v2/public/tastings/fixture-private/", 200),
        (login, 302), (login + "callback/", 302),
    ):
        for index in range(4):
            request(path, code if index < 3 else 429,
                    headers={"X-Tea-Viewer": "192.0.2.11", "X-Forwarded-For": f"203.0.113.{index}"})
        request(path, code, headers={"X-Tea-Viewer": "2001:db8::1"})


if sys.argv[1] == "offline":
    headers, body = wait("/healthz", 503)
    assert body == b"{}" and "Set-Cookie" not in headers
else:
    headers, body = wait("/healthz", 200)
    assert body == b"" and "Set-Cookie" not in headers
    if sys.argv[1] == "active":
        active()
    else:
        request("/api/v2/session/", 200)
