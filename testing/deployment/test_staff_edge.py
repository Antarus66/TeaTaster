"""Keep staff secrets and attempts isolated from the application origin."""

import unittest
from test_edge_cloud import HOST, ENDPOINT, CLOSED, evaluate
from deployment.edge import staff, policy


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
        for route in routes:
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

    def test_viewer_rejects_non_post_query_and_unknown_staff_path(self):
        state = CLOSED | {"mode": "open"}
        for path in ("/staff-access/begin", "/staff-access/finish"):
            self.assertEqual(evaluate(CLOSED, path=path, query={})["statusCode"], 503)
            self.assertEqual(
                evaluate(state, path=path, method="GET", query={})["statusCode"], 403
            )
            self.assertEqual(evaluate(state, path=path)["statusCode"], 403)
            result = evaluate(state, path=path, query={})
            self.assertEqual(result["uri"], path)
            self.assertNotIn("x-tea-staff-origin", result["headers"])
        self.assertEqual(
            evaluate(state, path="/staff-access/other", query={})["statusCode"], 403
        )
