"""Check readiness at worker boot and serve a local liveness probe."""

import http.client
import time


def admit(application, ready):
    for delay in (1, 2):
        if ready():
            break
        time.sleep(delay)
    else:
        if not ready():
            raise RuntimeError("Database readiness failed")

    def worker(environ, start_response):
        if environ.get("PATH_INFO") != "/healthz":
            return application(environ, start_response)
        allowed = (
            environ.get("REMOTE_ADDR") == "127.0.0.1"
            and environ.get("REQUEST_METHOD") == "GET"
        )
        status = "200 OK" if allowed else "404 Not Found"
        start_response(status, [("Content-Length", "0"), ("Cache-Control", "no-store")])
        return [b""]

    return worker


def live():
    connection = http.client.HTTPConnection("127.0.0.1", 8000, timeout=3)
    try:
        connection.request("GET", "/healthz")
        return connection.getresponse().status == 200
    except (OSError, http.client.HTTPException):
        return False
    finally:
        connection.close()


if __name__ == "__main__":
    raise SystemExit(0 if live() else 1)
