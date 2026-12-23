"""Check readiness via loopback without relaxing production Host validation."""
import http.client
import json
import os

from .deployment import production_host


def ready():
    connection = http.client.HTTPConnection("127.0.0.1", 8000, timeout=3)
    try:
        connection.request("GET", "/api/v1/ready/", headers={"Host": production_host(os.environ)})
        response = connection.getresponse()
        if response.status != 200:
            return False
        data = json.load(response)
        return isinstance(data, dict) and data.get("ready") is True
    except (OSError, ValueError, http.client.HTTPException):
        return False
    finally:
        connection.close()


if __name__ == "__main__":
    raise SystemExit(0 if ready() else 1)
