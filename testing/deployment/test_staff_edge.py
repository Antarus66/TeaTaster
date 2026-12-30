"""Keep staff secrets and attempts isolated from the application origin."""

import json
import unittest
from unittest.mock import patch
from test_edge_cloud import HOST, ENDPOINT, CLOSED, evaluate
from deployment.edge import staff, policy


# Synthetic request fields only. CloudFront owns cryptographic verification.
GRANT = {
    "CloudFront-Policy": {"value": "synthetic-policy"},
    "CloudFront-Signature": {"value": "synthetic-signature"},
    "CloudFront-Key-Pair-Id": {"value": "fixture-key"},
    "CloudFront-Hash-Algorithm": {"value": "SHA256"},
}


class StaffRoutes(unittest.TestCase):
    def setUp(self):
        self.settings = dict(
            host=HOST,
            endpoint=ENDPOINT,
            origin_key="c" * 64,
            function_arn="viewer",
            policy_id="app",
            cert_arn="certificate",
            reference="synthetic",
            broker_host="abcde12345.execute-api.eu-central-1.amazonaws.com",
            broker_policy_id="broker",
            broker_key="a" * 64,
            operator_key_group_id="11111111-2222-4333-8444-555555555555",
        )

    def test_exact_paths_have_separate_cookies_and_origin_secrets(self):
        config = staff.with_staff(**self.settings)
        app, broker = config["Origins"]["Items"]
        self.assertNotIn(self.settings["broker_key"], str(app))
        self.assertNotIn(self.settings["origin_key"], str(broker))
        self.assertEqual(
            broker["CustomHeaders"]["Items"],
            [dict(HeaderName="X-Tea-Staff-Origin", HeaderValue="a" * 64)],
        )
        self.assertEqual(
            broker["CustomOriginConfig"]["OriginProtocolPolicy"], "https-only"
        )
        routes = config["CacheBehaviors"]["Items"]
        self.assertEqual(
            [r["PathPattern"] for r in routes],
            ["/staff-access/begin", "/staff-access/finish"],
        )
        self.assertNotIn("TrustedKeyGroups", config["DefaultCacheBehavior"])
        for route in routes:
            self.assertEqual(
                route["TrustedKeyGroups"],
                dict(
                    Enabled=True,
                    Quantity=1,
                    Items=[self.settings["operator_key_group_id"]],
                ),
            )
            self.assertEqual(route["TargetOriginId"], broker["Id"])
            self.assertEqual(route["ViewerProtocolPolicy"], "https-only")
            self.assertEqual(route["CachePolicyId"], policy.CACHING_DISABLED)
            self.assertEqual(route["OriginRequestPolicyId"], "broker")
            self.assertEqual(
                route["FunctionAssociations"],
                config["DefaultCacheBehavior"]["FunctionAssociations"],
            )
        request = staff.staff_policy("broker")
        self.assertEqual(
            request["QueryStringsConfig"], dict(QueryStringBehavior="none")
        )
        self.assertEqual(
            request["CookiesConfig"]["Cookies"]["Items"], ["__Host-tea_staff_attempt"]
        )
        self.assertEqual(
            set(request["HeadersConfig"]["Headers"]["Items"]),
            {
                "Origin",
                "Content-Type",
                "Sec-Fetch-Site",
                "X-Tea-CSRF",
                "X-Tea-Deployment",
            },
        )

    def test_wrong_region_host_or_shared_bindings(self):
        for drift in (
            dict(broker_host="other.example.test"),
            dict(
                broker_host=self.settings["broker_host"].replace(
                    "eu-central-1", "us-east-1"
                )
            ),
            dict(broker_policy_id="app"),
            dict(operator_key_group_id=None),
            dict(operator_key_group_id=""),
            dict(operator_key_group_id="*"),
            dict(operator_key_group_id="fixture-group"),
            dict(broker_key="c" * 64),
        ):
            with self.assertRaises(ValueError):
                staff.with_staff(**(self.settings | drift))

    def test_operator_policy_only_covers_the_short_staff_entry_window(self):
        with patch.object(staff.time, "time", return_value=1000):
            policy_bytes = staff.operator_policy(HOST)
        self.assertNotIn(b" ", policy_bytes)
        self.assertEqual(
            json.loads(policy_bytes),
            {
                "Statement": [
                    {
                        "Resource": f"https://{HOST}/staff-access/*",
                        "Condition": {
                            "DateGreaterThan": {"AWS:EpochTime": 999},
                            "DateLessThan": {"AWS:EpochTime": 1300},
                        },
                    }
                ],
            },
        )
        for host in ("*.example.test", "localhost", HOST + "/admin"):
            with self.assertRaises(ValueError):
                staff.operator_policy(host)

    def test_open_and_opening_cannot_allocate_anonymous_staff_attempts(self):
        for state in (
            CLOSED | {"mode": "opening", "expires": 1100},
            CLOSED | {"mode": "open"},
        ):
            self.assertEqual(evaluate(state)["uri"], "/api/v2/session/")
            for path in ("/staff-access/begin", "/staff-access/finish"):
                self.assertEqual(
                    evaluate(state, path=path, query={})["statusCode"], 403
                )
                result = evaluate(state, path=path, query={}, extra_cookies=GRANT)
                self.assertEqual(result["uri"], path)
                self.assertNotIn("x-tea-staff-origin", result["headers"])

    def test_cloudfront_viewer_avoids_unsupported_for_of(self):
        # Node accepts this syntax, but CloudFront JS 2.0 rejects the entire viewer.
        source = policy.viewer_code("www.teawheel.com")
        self.assertNotRegex(source, rb"\bfor\s*\([^;)]*\bof\b")

    def test_incomplete_duplicate_or_wrong_operator_cookie_form_denied(self):
        state = CLOSED | {"mode": "open"}
        grants = [
            {k: v for k, v in GRANT.items() if k != missing} for missing in GRANT
        ] + [
            GRANT | {"CloudFront-Policy": {"value": "a", "multiValue": [{}, {}]}},
            GRANT | {"CloudFront-Expires": {"value": "1100"}},
            GRANT | {"CloudFront-Hash-Algorithm": {"value": "SHA1"}},
            GRANT | {"CloudFront-Signature": {"value": ""}},
        ]
        for grant in grants:
            result = evaluate(
                state, path="/staff-access/begin", query={}, extra_cookies=grant
            )
            self.assertEqual(result["statusCode"], 403)
            self.assertNotIn("synthetic", str(result))

    def test_credentialed_requests_still_require_gate_method_path_and_plain_body(self):
        state = CLOSED | {"mode": "open"}
        for path in ("/staff-access/begin", "/staff-access/finish"):
            request = dict(path=path, query={}, extra_cookies=GRANT)
            self.assertEqual(evaluate(CLOSED, **request)["statusCode"], 503)
            for change in (
                {"method": "GET"},
                {"method": "OPTIONS"},
                {"query": {"Policy": {"value": "synthetic"}}},
                {"path": "/staff-access/other"},
                {"extra_headers": {"content-encoding": {"value": "gzip"}}},
                {"extra_headers": {"content-encoding": {"value": ""}}},
                {
                    "extra_cookies": GRANT
                    | {
                        "__Host-tea_staff_attempt": {
                            "value": "a",
                            "multiValue": [{}, {}],
                        }
                    }
                },
            ):
                self.assertEqual(
                    evaluate(state, **(request | change))["statusCode"], 403
                )
