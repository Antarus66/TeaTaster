"""Verify the deployed renderer and proxy on disposable loopback networks only."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import statistics
import time

from csp import HEADER, check_headers, fixtures, sample
from edge import Document, reload_gateway


def documents(edge, mode):
    def load(path, headers=None):
        response, body = edge.request(path, 200, headers=headers)
        nonce = Document(body).nonce
        check_headers(response, mode, nonce, path.startswith("/share/"))
        assert not response.get("ETag") and not response.get("Last-Modified")
        return nonce

    paths = ("/", "/collection", "/new-degustation", "/trash", "/share/fixture", "/tastings/1")
    with ThreadPoolExecutor(max_workers=4) as pool:
        values = list(pool.map(load, paths * 2))
    conditional = {"If-None-Match": "*", "If-Modified-Since": "Fri, 01 Jan 2100 00:00:00 GMT"}
    values.extend(load(path, conditional) for path in paths)
    assert len(set(values)) == len(values)

    timings = []
    for _ in range(12):
        start = time.perf_counter()
        headers, body = edge.request("/", 200)
        timings.append((time.perf_counter() - start) * 1000)
        nonce = Document(body).nonce
        check_headers(headers, mode, nonce)
        assert nonce not in values
        values.append(nonce)
    print(mode, "30 unique documents, warm home median %.2f ms" % statistics.median(timings[2:]),
          flush=True)


def start_upstream(candidate):
    assert candidate.name.startswith("tea-release-check-") and candidate.config["BIND_IP"] == "127.0.0.1"
    cases = fixtures()
    candidate.compose("exec", "-T", "web", "sh", "-c", "cat >/tmp/csp-cases.json",
                      data=json.dumps(cases).encode())
    candidate.compose("exec", "-T", "-d", "web", "node", "-e",
                      Path(__file__).with_name("upstream.cjs").read_text())
    return cases


def upstream_checks(candidate, edge, mode, cases):
    # This additional location exists only in the throwaway gateway. Recreating
    # the gateway on each mode change discards the fixture configuration.
    candidate.compose("exec", "-T", "gateway", "sh", "-ec", """
        cd /etc/nginx/conf.d
        sed -i '/^    location = \\/_staff/i\\
    location ^~ /csp-fixture/ { include /etc/nginx/browser.conf; proxy_pass http://web:3001; }\\
    location ^~ /share/csp-failure/ { include /etc/nginx/browser.conf; add_header Cache-Control "private, no-store" always; proxy_pass http://127.0.0.1:1; }
        ' default.conf
    """)
    reload_gateway(candidate)
    for _ in range(50):
        _, body = edge.request("/csp-fixture/missing", (200, 404, 502))
        if body == b"ok":
            break
        time.sleep(0.1)
    else:
        raise AssertionError("Fixture listener unavailable")
    for name, (_, _, expected) in cases.items():
        headers, body = edge.request("/csp-fixture/" + name, 200, headers={
            HEADER: sample(), "X-Tea-CSP-Mode": "off",
            "Content-Security-Policy": "default-src *",
            "Content-Security-Policy-Report-Only": "default-src *",
        })
        assert body == b"ok" and not headers.get("X-Tea-CSP-Mode"), name
        check_headers(headers, mode, expected)
    headers, body = edge.request("/csp-fixture/server-error", 500)
    check_headers(headers, mode, Document(body).nonce)
    headers, _ = edge.request("/share/csp-failure/", 502)
    check_headers(headers, mode, shared=True)
