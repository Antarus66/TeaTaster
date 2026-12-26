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


class Probe(BaseHTTPRequestHandler):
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


def request(tls, method, path, status):
    port = 443 if tls else 8088
    conn = http.client.HTTPConnection(HOST, timeout=5)
    sock = socket.create_connection(("gateway", port), timeout=5)
    conn.sock = tls.wrap_socket(sock, server_hostname=HOST) if tls else sock
    try:
        conn.request(method, path, b"{}" if method == "PATCH" else None, headers={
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
            assert not result.getheader("Location")
            assert result.headers.get_all("Cache-Control") == ["private, no-store"]
    finally:
        conn.close()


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
        for context in (None, tls):
            for version in ("v1", "v2"):
                base = "/api/" + version + "/"
                for resource in ("wheels/current/", "wheels/5/"):
                    request(context, "GET", base + resource + QUERY, 200)
                request(context, "PATCH", base + "tastings/5/" + QUERY, 200)
                for reserved in ("ready", "schema", "swagger", "redoc"):
                    status = 200 if not context and version == "v1" else 404
                    request(context, "GET", base + reserved + "/", status)
            for path in ("/api/v3/wheels/current/", "/api/v20/session/", "/api/wheels/"):
                request(context, "GET", path, 404)
        server.shutdown()
    print("Version routing passed")


if __name__ == "__main__":
    main()
