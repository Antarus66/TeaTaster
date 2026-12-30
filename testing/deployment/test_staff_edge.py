"""Keep staff secrets and attempts isolated from the application origin."""

import hashlib
import unittest
from test_edge_cloud import HOST, ENDPOINT, CLOSED, evaluate
from deployment.edge import staff, policy


def challenge(phase):
    begin = phase == "begin"
    return dict(
        path="/staff-access/" + phase,
        query={},
        extra_headers={
            "origin": {"value": "https://" + HOST},
            "content-type": {"value": "application/json"},
            "sec-fetch-site": {"value": "same-origin"},
            "x-tea-csrf": {"value": "begin" if begin else "a" * 64},
        },
        extra_cookies={}
        if begin
        else {"__Host-tea_staff_attempt": {"value": "b" * 64}},
    )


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
            self.assertNotIn("TrustedKeyGroups", route)
            self.assertNotIn("TrustedSigners", route)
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
            dict(broker_key="c" * 64),
        ):
            with self.assertRaises(ValueError):
                staff.with_staff(**(self.settings | drift))

    def test_challenge_needs_no_signing_cookie_and_cannot_assert_staff_identity(self):
        for state in (
            CLOSED | {"mode": "opening", "expires": 1100},
            CLOSED | {"mode": "open"},
        ):
            self.assertEqual(evaluate(state)["uri"], "/api/v2/session/")
            for phase in ("begin", "finish"):
                request = challenge(phase)
                result = evaluate(state, **request)
                self.assertEqual(result["uri"], request["path"])
                self.assertNotIn("x-tea-staff-origin", result["headers"])
                self.assertNotIn("x-tea-staff", result["headers"])
                self.assertEqual(
                    result["headers"]["x-tea-deployment"]["value"], state["deployment"]
                )

    def test_closed_and_private_test_access_still_protect_both_routes(self):
        cookie = "c" * 64
        private = CLOSED | dict(
            mode="test",
            expires=1100,
            testerDigest=hashlib.sha256(cookie.encode()).hexdigest(),
        )
        for phase in ("begin", "finish"):
            request = challenge(phase)
            for state in (CLOSED, private, private | {"expires": 999}):
                self.assertEqual(evaluate(state, **request)["statusCode"], 503)
            result = evaluate(private, cookie=cookie, **request)
            self.assertEqual(result["uri"], request["path"])
            self.assertNotIn("__Host-tea_tester", result["cookies"])
            self.assertEqual(
                evaluate(private, cookie=cookie, duplicate=True, **request)[
                    "statusCode"
                ],
                503,
            )

    def test_cloudfront_viewer_avoids_unsupported_for_of(self):
        self.assertNotRegex(
            policy.viewer_code("www.teawheel.com"), rb"\bfor\s*\([^;)]*\bof\b"
        )

    def test_reject_ambiguous_or_cross_origin_challenges(self):
        state = CLOSED | {"mode": "open"}
        for phase in ("begin", "finish"):
            request = challenge(phase)
            for change in (
                {"method": "GET"},
                {"method": "OPTIONS"},
                {"query": {"code": {"value": "synthetic"}}},
                {"path": "/staff-access/other"},
                {"path": request["path"] + "/"},
                {
                    "extra_cookies": {
                        "__Host-tea_staff_attempt": {
                            "value": "b" * 64,
                            "multiValue": [{}, {}],
                        }
                    }
                },
                {"extra_cookies": {"__Host-tea_staff_attempt": {"value": "short"}}},
                {"extra_headers": {}},
            ):
                self.assertEqual(
                    evaluate(state, **(request | change))["statusCode"], 403
                )
            headers = request["extra_headers"]
            for name, value in (
                ("origin", "https://other.example.test"),
                ("sec-fetch-site", "cross-site"),
                ("content-type", "text/plain"),
                ("x-tea-csrf", "invalid"),
                ("content-encoding", ""),
                ("content-encoding", "gzip"),
            ):
                for field in [
                    {"value": value},
                    dict(headers.get(name, {}), multiValue=[{}, {}]),
                ]:
                    changed = request | {"extra_headers": headers | {name: field}}
                    self.assertEqual(evaluate(state, **changed)["statusCode"], 403)

    def test_finish_requires_attempt_and_proof_even_with_old_cloudfront_cookie(self):
        state = CLOSED | {"mode": "open"}
        request = challenge("finish")
        request["extra_cookies"] = {"CloudFront-Policy": {"value": "unused"}}
        self.assertEqual(evaluate(state, **request)["statusCode"], 403)
        request = challenge("finish")
        request["extra_headers"]["x-tea-csrf"] = {"value": "begin"}
        self.assertEqual(evaluate(state, **request)["statusCode"], 403)
