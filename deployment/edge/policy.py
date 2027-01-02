"""Build the closed CloudFront configuration. Do not log request objects."""

from dataclasses import dataclass, field
import hashlib
import json
from pathlib import Path
import re
import secrets
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "backend"))
from config.deployment import domain


CACHING_DISABLED = "4135ea2d-6df8-44a3-9df3-4b5a84be39ad"
HEX = r"[0-9a-f]{64}"


def _items(*items):
    return {"Quantity": len(items), "Items": list(items)}


def _host(host):
    host = domain(host, "host")
    if host.endswith((".cloudfront.net", ".amazonlightsail.com")):
        raise ValueError("A canonical application domain is required")
    return host


def viewer_code(host):
    """The allowed domain is independent of the mutable admission record."""
    source = Path(__file__).with_name("viewer.js").read_text()
    system = Path(__file__).resolve().parents[2] / "frontend/src/design-system"
    assets = system / "assets/maintenance"
    tokens = dict(re.findall(r"(--tt-[\w-]+): ([^;]+);", (system / "tokens/tokens.css").read_text()))
    css = re.sub(r"\s*([{}:;,])\s*", r"\1", (assets / "page.module.css").read_text())
    page = (assets / "page.html").read_text().replace("{css}", css)
    page = re.sub(r"var\((--tt-[\w-]+)\)", lambda match: tokens[match[1]], page)
    page = re.sub(r"\s*\n\s*", "", page)
    copy = json.loads((assets / "copy.json").read_text())
    source = source.replace("__PUBLIC_HOST__", _host(host))
    source = source.replace("__PAGE__", json.dumps(page, ensure_ascii=False))
    source = source.replace("__COPY__", json.dumps(copy, ensure_ascii=False, separators=(",", ":")))
    code = source.encode("utf-8")
    if len(code) > 10240:
        raise ValueError("CloudFront viewer exceeds 10 KB")
    return code


def function_config(kvs_arn):
    return {
        "Runtime": "cloudfront-js-2.0",
        "Comment": "Tea service admission",
        "KeyValueStoreAssociations": _items({"KeyValueStoreARN": kvs_arn}),
    }


def request_policy(name):
    """Use only the original viewer inputs required by the app."""
    return {
        "Name": name,
        "HeadersConfig": {
            "HeaderBehavior": "whitelist",
            "Headers": _items(
                "Accept", "Content-Type", "Origin", "X-CSRFToken", "If-Match",
                "X-Email-Verification-Key", "X-Password-Reset-Key",
                "X-Tea-Viewer", "X-Tea-Deployment", "CloudFront-Forwarded-Proto",
            ),
        },
        "CookiesConfig": {
            "CookieBehavior": "whitelist",
            "Cookies": _items("sessionid", "csrftoken", "tea_staff"),
        },
        "QueryStringsConfig": {"QueryStringBehavior": "all"},
    }


def distribution(*, host, endpoint, origin_key, function_arn, policy_id, cert_arn, reference):
    """Return a create_distribution config for a verified private service."""
    host = _host(host)
    endpoint = domain(endpoint, "endpoint")
    if not endpoint.endswith(".cs.amazonlightsail.com") or not re.fullmatch(HEX, origin_key):
        raise ValueError("Invalid origin binding")
    if not all((function_arn, policy_id, cert_arn, reference)):
        raise ValueError("Missing edge resource")
    origin = {
        "Id": "gateway",
        "DomainName": endpoint,
        "CustomHeaders": _items({"HeaderName": "X-Tea-Origin", "HeaderValue": origin_key}),
        "CustomOriginConfig": {
            "HTTPPort": 80,
            "HTTPSPort": 443,
            "OriginProtocolPolicy": "https-only",
            "OriginSslProtocols": _items("TLSv1.2"),
        },
    }
    behavior = {
        "TargetOriginId": "gateway",
        "ViewerProtocolPolicy": "allow-all",
        "AllowedMethods": {
            **_items("GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE"),
            "CachedMethods": _items("GET", "HEAD"),
        },
        "CachePolicyId": CACHING_DISABLED,
        "OriginRequestPolicyId": policy_id,
        "Compress": False,
        "FunctionAssociations": _items({
            "FunctionARN": function_arn, "EventType": "viewer-request",
        }),
    }
    return {
        "CallerReference": reference,
        "Comment": "Tea service canonical gateway",
        "Aliases": _items(host),
        "Enabled": True,
        "Origins": _items(origin),
        "DefaultCacheBehavior": behavior,
        "CustomErrorResponses": _items(*(
            {"ErrorCode": code, "ErrorCachingMinTTL": 0}
            for code in (400, 403, 404, 405, 414, 416, 500, 501, 502, 503, 504)
        )),
        "ViewerCertificate": {
            "ACMCertificateArn": cert_arn,
            "SSLSupportMethod": "sni-only",
            "MinimumProtocolVersion": "TLSv1.2_2021",
        },
    }


@dataclass(frozen=True)
class TesterAccess:
    etag: str
    cookie: str = field(repr=False)


def stage_tester(client, arn, etag, current, *, host, deployment, ttl=600):
    """Called under the private prepare lock after closed-state readback."""
    host = _host(host)
    if not etag or current != {
        "version": 1, "host": host, "deployment": deployment, "mode": "closed"
    } or not re.fullmatch(HEX, deployment):
        raise ValueError("Expected this closed candidate")
    if type(ttl) is not int or not 1 <= ttl <= 900:
        raise ValueError("Invalid tester lifetime")
    value = secrets.token_hex(32)
    state = {
        **current,
        "mode": "test",
        "expires": int(time.time()) + ttl,
        "testerDigest": hashlib.sha256(value.encode("ascii")).hexdigest(),
    }
    updated = client.put_key(
        KvsARN=arn, IfMatch=etag, Key="admission", Value=json.dumps(state, separators=(",", ":"))
    )["ETag"]
    return TesterAccess(
        updated,
        f"__Host-tea_tester={value}; Path=/; Max-Age={ttl}; Secure; HttpOnly; SameSite=Lax",
    )
