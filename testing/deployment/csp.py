"""Independent browser-policy expectations and throwaway upstream inputs."""
from base64 import b64encode
import re
from secrets import token_bytes

HEADER = "X-Tea-Style-Nonce"
NONCE = r"[A-Za-z0-9+/]{21}[AQgw]=="
HTML = "text/html; charset=utf-8"
MODES = ("report-only", "enforce")


def sample():
    return b64encode(token_bytes(16)).decode("ascii")


def fixtures():
    nonce = sample()
    return {
        # Tuple of content type, response header values, expected authorization.
        "valid": (HTML, [nonce], nonce),
        "bare": ("text/html", [nonce], nonce),
        "missing": (HTML, [], None),
        "truncated": (HTML, [nonce[:-2]], None),
        "noncanonical": (HTML, [nonce[:21] + "B=="], None),
        "invalid": (HTML, [nonce + " extra"], None),
        "duplicate": (HTML, [nonce, nonce], None),
        "multiple": (HTML, [nonce, sample()], None),
        "data": ("application/json", [nonce], None),
        "client": (HTML, [], None),
    }


def policy(nonce):
    source = " 'nonce-" + nonce + "'" if nonce else ""
    return ("default-src 'self'; base-uri 'self'; object-src 'none'; script-src 'self'; "
            f"style-src 'self'{source}; style-src-elem 'self'{source}; style-src-attr 'none'; "
            "img-src 'self' data: https://avatars.githubusercontent.com https://lh3.googleusercontent.com "
            "https://graph.facebook.com; font-src 'self'; connect-src 'self'; worker-src 'self'")


def check_headers(headers, mode, nonce=None, shared=False):
    assert mode in MODES
    assert nonce is None or re.fullmatch(NONCE, nonce)
    assert not headers.get_all(HEADER)
    enforced = ["frame-ancestors 'none'"]
    reports = []
    (reports if mode == "report-only" else enforced).append(policy(nonce))
    assert headers.get_all("Content-Security-Policy") == enforced
    assert headers.get_all("Content-Security-Policy-Report-Only", []) == reports
    assert headers.get_all("X-Frame-Options") == ["DENY"]
    assert headers.get_all("X-Content-Type-Options") == ["nosniff"]
    assert headers.get_all("Referrer-Policy") == ["no-referrer" if shared else "same-origin"]
    assert headers.get_all("X-Robots-Tag", []) == (["noindex"] if shared else [])
    if shared or nonce:
        assert headers.get_all("Cache-Control") == ["private, no-store"]
