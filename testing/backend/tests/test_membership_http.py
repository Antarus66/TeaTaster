"""Check the reviewed membership extension of HTTP route metadata."""

from unittest import TestCase

from membership_contract import extend_http


class MembershipHttpTests(TestCase):
    def test_routes_are_added_after_owner_export_without_changing_existing(self):
        previous = ["api/v2/account/export/", "v2-export-account", []]
        following = ["api/v2/tea-types/", "v2-tea-types", []]
        projected = {"routes": [previous, following], "methods": {"unchanged": [200]}}
        result = extend_http(projected)
        self.assertEqual(result["routes"][0], previous)
        self.assertEqual(result["routes"][-1], following)
        self.assertEqual(len(result["routes"]), 16)
        self.assertEqual(result["methods"]["unchanged"], [200])
        self.assertEqual(result["methods"]["v2-membership"][0], 200)
        self.assertEqual(result["methods"]["v2-membership-grants"][0], 403)
        self.assertEqual(
            result["methods"]["v2-membership-matrix"][2], "application/json"
        )
