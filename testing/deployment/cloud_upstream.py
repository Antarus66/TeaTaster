"""Synthetic application in the API image. Never contact an external service."""

from wsgiref.simple_server import WSGIRequestHandler, make_server

from config.liveness import admit
from config.social import PRODUCTION_PROVIDERS


class Quiet(WSGIRequestHandler):
    def log_message(self, *args):
        pass


def app(request, start):
    path = request["PATH_INFO"]
    viewer = request.get("HTTP_X_FORWARDED_FOR")
    if (request["HTTP_HOST"] != "tea.example.test"
            or viewer not in {"192.0.2.10", "192.0.2.11", "2001:db8::1"}
            or request.get("HTTP_X_REAL_IP") != viewer
            or request.get("HTTP_X_FORWARDED_PROTO") != "https"
            or request.get("HTTP_X_TEA_STAFF") != "0"
            or any(request.get(key) for key in (
                "HTTP_X_TEA_ORIGIN", "HTTP_X_TEA_DEPLOYMENT", "HTTP_X_TEA_VIEWER",
                "HTTP_FORWARDED", "HTTP_CLOUDFRONT_FORWARDED_PROTO",
            ))
            or "tea_staff" in request.get("HTTP_COOKIE", "")
            or "tester" in request.get("HTTP_COOKIE", "")):
        start("403 Forbidden", [])
        return [b""]
    if path.startswith("/accounts/"):
        if path.split("/")[2] not in PRODUCTION_PROVIDERS:
            start("404 Not Found", [])
            return [b""]
        start("302 Found", [("Location", "https://tea.example.test/new-degustation")])
        return [b""]
    if path == "/api/v2/tastings/7/":
        if request.get("HTTP_IF_MATCH") != '"proof"':
            start("412 Precondition Failed", [
                ("Content-Type", "application/problem+json"), ("Retry-After", "5"),
            ])
            return [b'{"status":412}']
        if (request.get("HTTP_X_CSRFTOKEN") != "fixture-token"
                or request.get("HTTP_ORIGIN") != "https://tea.example.test"
                or request.get("CONTENT_TYPE") != "application/json"
                or request.get("QUERY_STRING") != "before=a%2Bb&repeat=1&repeat=2"
                or request.get("HTTP_COOKIE") != "sessionid=fixture-private; csrftoken=fixture-token"
                or request["wsgi.input"].read(int(request["CONTENT_LENGTH"])) != b"{}"):
            start("400 Bad Request", [])
        else:
            start("204 No Content", [])
        return [b""]
    headers = [
        ("Content-Type", request.get("HTTP_ACCEPT", "application/json")),
        ("ETag", '"proof"'),
        ("Link", '</api/v2/teas/?page=2>; rel="next"'),
        ("Vary", "Cookie, Accept"),
    ]
    if path == "/api/v2/session/":
        headers.append(("Set-Cookie", "sessionid=fixture-private; Secure; HttpOnly"))
    start("200 OK", headers)
    vendor = request.get("HTTP_ACCEPT") == "application/vnd.tea-taster+json"
    if path == "/api/v2/session/" and vendor:
        return [
            b'{"data":{"user":null},"_actions":{},'
            b'"_links":{"current-wheel":{"href":"/api/v2/wheels/current/"}}}'
        ]
    return [b'{"user":null}']


with make_server("127.0.0.1", 8000, admit(app, lambda: True), handler_class=Quiet) as server:
    server.serve_forever()
