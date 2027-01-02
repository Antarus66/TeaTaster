"""Exercise CloudFront configuration and its actual viewer function offline."""

import hashlib
import json
from pathlib import Path
import subprocess
import sys
import unittest
from unittest.mock import Mock, patch

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from deployment.edge import policy

HOST = "tea.example.test"
ENDPOINT = "tea.demo.cs.amazonlightsail.com"
DEPLOYMENT = "a" * 64
CLOSED = {"mode": "closed", "host": HOST, "version": 1, "deployment": DEPLOYMENT}


def evaluate(
    state, *, host=HOST, path="/api/v2/session/", method="POST", cookie="",
    duplicate=False, query=None, extra_headers=None, extra_cookies=None,
):
    """Provide a synthetic JS 2.0 runtime with no network or credentials."""
    event = {
        "viewer": {"ip": "192.0.2.10"},
        "request": {
            "method": method,
            "uri": path,
            "headers": {
                "host": {"value": host},
                "x-tea-origin": {"value": "forged"},
                "x-tea-deployment": {"value": "forged"},
                "x-tea-viewer": {"value": "forged"},
                "x-tea-staff": {"value": "1"},
                "x-tea-staff-origin": {"value": "forged"},
                "cloudfront-forwarded-proto": {"value": "https"},
                "if-match": {"value": '"proof"'},
            },
            "querystring": {"code": {"value": "private"}} if query is None else query,
            "cookies": {
                "__Host-tea_tester": {"value": cookie},
                "sessionid": {"value": "session"},
            },
        },
    }
    event["request"]["headers"].update(extra_headers or {})
    event["request"]["cookies"].update(extra_cookies or {})
    if duplicate:
        event["request"]["cookies"]["__Host-tea_tester"]["multiValue"] = [
            {"value": cookie}, {"value": "other"},
        ]
    fixture = json.dumps({"state": state, "event": event})
    source = policy.viewer_code(HOST).decode()
    source = source.replace("import cf from 'cloudfront';", "")
    shim = """
const {state, event} = JSON.parse(require('node:fs').readFileSync(0,'utf8'));
const cf = {kvs: () => ({ get: async (key, options) => {
  if (key !== 'admission' || options.format !== 'json' || !state) throw Error();
  return state;
}})};
Date.now = () => 1000000;
"""
    code = shim + source + "\nhandler(event).then(out => process.stdout.write(JSON.stringify(out)));"
    result = subprocess.run(
        ["node", "-e", code], input=fixture, capture_output=True, check=True, text=True
    )
    return json.loads(result.stdout)


class ViewerTests(unittest.TestCase):
    def test_maintenance_documents(self):
        self.assertLessEqual(len(policy.viewer_code("www.teawheel.com")), 10240)
        headers = {"accept": {"value": "text/html,application/xhtml+xml"},
                   "sec-fetch-dest": {"value": "document"}}
        retry = {"retry": {"value": "1"}}
        for locale, lang, label in (("uk-UA", "uk", "Спробувати ще раз"),
                                    ("cs", "cs", "Zkusit znovu"),
                                    ("fr", "en", "Try again")):
            headers["accept-language"] = {"value": locale}
            result = evaluate(CLOSED, method="GET", path="/", extra_headers=headers)
            self.assertEqual(result["statusCode"], 503)
            self.assertEqual(result["headers"], {
                "content-type": {"value": "text/html; charset=utf-8"},
                "cache-control": {"value": "private, no-store"},
                "referrer-policy": {"value": "no-referrer"},
                "x-robots-tag": {"value": "noindex"},
            })
            body = result["body"]
            for expected in (f'lang="{lang}"', label, "<svg", "10 ", '<form action="/">'):
                self.assertIn(expected, body)
            for forbidden in ("private", "var(--", "<script", "src=", "{waiting}", DEPLOYMENT):
                self.assertNotIn(forbidden, body)
        state = dict(CLOSED, mode="test", testerDigest="b" * 64, expires=1100)
        args = dict(method="GET", path="/", extra_headers=headers, query=retry)
        self.assertIn("still in progress", evaluate(state, **args)["body"])
        self.assertEqual(evaluate(dict(CLOSED, mode="open"), **args)["uri"], "/")
        for invalid in (None, dict(state, expires=999), dict(state, testerDigest="bad"),
                        dict(CLOSED, mode="other"), dict(CLOSED, deployment="bad")):
            self.assertNotIn("body", evaluate(invalid, **args))

    def test_maintenance_preserves_empty_denials(self):
        html = {"accept": {"value": "text/html"}}
        for path in ("/api/v2/session/", "/admin/", "/staff-access/begin", "/healthz",
                     "/_next/data", "/logo.svg"):
            self.assertNotIn("body", evaluate(CLOSED, method="GET", path=path, extra_headers=html))
        for method, headers in (("HEAD", html), ("POST", html), ("GET", {}),
                                ("GET", {"accept": {"value": "application/json"}}),
                                ("GET", {**html, "sec-fetch-dest": {"value": "empty"}})):
            result = evaluate(CLOSED, method=method, path="/", extra_headers=headers)
            self.assertEqual(result["statusCode"], 503)
            self.assertNotIn("body", result)

    def test_interrupted_public_smoke_expires_without_controller_cleanup(self):
        state = dict(CLOSED, mode="opening")
        for expires in (None, 1000, 1121, "1100"):
            self.assertEqual(evaluate(dict(state,expires=expires))["statusCode"],503)
        self.assertEqual(evaluate(dict(state,expires=1120))["method"],"POST")
        self.assertEqual(evaluate(dict(state,mode="open",expires=1000))["statusCode"],503)

    def test_denial_and_retirement_precede_forwarding(self):
        for state in (None, {}, CLOSED, {**CLOSED, "mode": "other"},
                      {**CLOSED, "mode": "open", "version": 2},
                      {**CLOSED, "mode": "open", "deployment": None},
                      {**CLOSED, "mode": "open", "host": "other.example.test"}):
            self.assertEqual(evaluate(state)["statusCode"], 503)
        for host in (ENDPOINT, "random.cloudfront.net", "other.example.test"):
            self.assertEqual(evaluate({**CLOSED, "mode": "open"}, host=host)["statusCode"], 403)
        for uri in ("/api/v1", "/api/v1/", "/api/v1/session/", "/api/v1/logout"):
            denied = evaluate(None, path=uri)
            self.assertEqual(denied["statusCode"], 404)
            self.assertEqual(denied["body"], "{}")
            self.assertNotIn("body", evaluate(None, path=uri, method="HEAD"))
            self.assertNotIn("location", denied["headers"])
            self.assertIn("no-store", denied["headers"]["cache-control"]["value"])

    def test_private_expiry_revocation_and_callback(self):
        client = Mock()
        client.put_key.return_value = {"ETag": "next"}
        with patch.object(policy.time, "time", return_value=1000):
            grant = policy.stage_tester(
                client, "arn", "prior", CLOSED, host=HOST, deployment=DEPLOYMENT
            )
        sent = client.put_key.call_args.kwargs
        self.assertEqual((sent["Key"], sent["IfMatch"]), ("admission", "prior"))
        token = grant.cookie.split(";", 1)[0].split("=")[1]
        self.assertNotIn(token, repr(grant))
        self.assertNotIn(token, sent["Value"])
        for flag in ("Secure", "HttpOnly", "SameSite=Lax", "Path=/", "Max-Age=600"):
            self.assertIn(flag, grant.cookie)
        state = json.loads(sent["Value"])
        self.assertEqual(state["testerDigest"], hashlib.sha256(token.encode()).hexdigest())
        permitted = evaluate(state, cookie=token, path="/accounts/github/login/callback/")
        self.assertEqual(permitted["cookies"], {"sessionid": {"value": "session"}})
        self.assertEqual(permitted["querystring"]["code"]["value"], "private")
        for denied in (
            evaluate(state), evaluate(CLOSED, cookie=token), evaluate(state, cookie="d" * 64),
            evaluate(state, cookie=token, duplicate=True),
            evaluate({**state, "expires": 1000}, cookie=token),
            evaluate({**state, "expires": 1901}, cookie=token),
        ):
            self.assertEqual(denied["statusCode"], 503)
        for invalid in ({"ttl": 901}, {"ttl": 0}, {"deployment": "b" * 64}):
            args = {"host": HOST, "deployment": DEPLOYMENT, **invalid}
            with self.assertRaises(ValueError):
                policy.stage_tester(client, "arn", "prior", CLOSED, **args)
        client.put_key.assert_called_once()

    def test_viewer_binds_trusted_values_without_origin_credentials(self):
        forwarded = evaluate({**CLOSED, "mode": "open"})
        headers = forwarded["headers"]
        self.assertEqual(headers["x-tea-viewer"]["value"], "192.0.2.10")
        self.assertEqual(headers["x-tea-deployment"]["value"], DEPLOYMENT)
        self.assertEqual(headers["if-match"]["value"], '"proof"')
        for field in ("x-tea-origin", "x-tea-staff", "cloudfront-forwarded-proto"):
            self.assertNotIn(field, headers)

    def test_request_and_distribution_boundaries(self):
        request = policy.request_policy("fixture")
        self.assertEqual(set(request["CookiesConfig"]["Cookies"]["Items"]),
                         {"sessionid", "csrftoken", "tea_staff"})
        headers = request["HeadersConfig"]["Headers"]["Items"]
        self.assertNotIn("Host", headers)
        self.assertNotIn("X-Forwarded-For", headers)
        self.assertTrue({"If-Match", "X-CSRFToken", "Origin", "Accept",
                         "X-Email-Verification-Key", "X-Password-Reset-Key",
                         "CloudFront-Forwarded-Proto"}.issubset(headers))
        self.assertEqual(request["QueryStringsConfig"]["QueryStringBehavior"], "all")
        config = policy.distribution(
            host=HOST, endpoint=ENDPOINT, origin_key="c" * 64, function_arn="function",
            policy_id="policy", cert_arn="certificate", reference="synthetic",
        )
        origin = config["Origins"]["Items"][0]
        self.assertEqual(origin["DomainName"], ENDPOINT)
        self.assertEqual(origin["CustomOriginConfig"]["OriginProtocolPolicy"], "https-only")
        self.assertNotIn(b"c" * 64, policy.viewer_code(HOST))
        behavior = config["DefaultCacheBehavior"]
        self.assertEqual(behavior["ViewerProtocolPolicy"], "allow-all")
        self.assertEqual(behavior["CachePolicyId"], policy.CACHING_DISABLED)
        self.assertEqual(behavior["AllowedMethods"]["Quantity"], 7)
        self.assertEqual(behavior["FunctionAssociations"]["Items"][0]["EventType"],
                         "viewer-request")
        for error in config["CustomErrorResponses"]["Items"]:
            self.assertEqual(error["ErrorCachingMinTTL"], 0)
        self.assertEqual(policy.function_config("store")["Runtime"], "cloudfront-js-2.0")
        for host in (ENDPOINT, "random.cloudfront.net", "example.test/invalid"):
            with self.assertRaises(ValueError):
                policy.viewer_code(host)


if __name__ == "__main__":
    unittest.main()
