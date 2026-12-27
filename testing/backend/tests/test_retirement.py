"""Protect historical and active inventories independently."""

import unittest
from unittest.mock import patch

import compatibility
import czech_contract
import http_contract
import retirement
import v1_contract
import v2_contract
import verify


class RetirementTests(unittest.TestCase):
    def setUp(self):
        _, schema = compatibility.load_reference(verify.REFERENCE)
        corrected = v1_contract.expected_schema(czech_contract.expected_schema(schema))
        self.dual = v2_contract.expected_schema(corrected)

    def test_exact_schema_without_product_aliases(self):
        active = retirement.active_schema(self.dual)
        observed = {
            (method, path)
            for path, methods in active["paths"].items()
            for method in methods
        }
        self.assertEqual(observed, v2_contract.OPERATIONS | {("get", "/api/v1/ready/")})
        self.assertEqual(compatibility.operation_count(self.dual), 43)
        self.assertEqual(compatibility.operation_count(active), 21)
        for path, methods in active["paths"].items():
            self.assertEqual(methods, self.dual["paths"][path])
        legacy = self.dual["paths"]["/api/v1/teas/"]
        other = retirement.active_schema(self.dual)
        other["paths"]["/api/v1/alias/"] = legacy
        self.assertTrue(compatibility.changed_path(active, other))
        del self.dual["paths"]["/api/v1/teas/"]
        with self.assertRaises(KeyError):
            retirement.active_schema(self.dual)

    def test_route_comparison_preserves_reserved_and_undocumented_paths(self):
        legacy = [
            [
                "api/v1/"
                + route.replace("{id}", "<int:pk>").replace("{token}", "<str:token>")
            ]
            for route in retirement.PRODUCT
        ]
        retained = [["admin/"], ["api/v1/schema/"], ["api/v1/ready/"], ["api/v2/teas/"]]
        active = {"routes": retained, "reverse": {}, "versioned": {}, "methods": {}}
        dual = active | {"routes": retained + legacy}
        self.assertEqual(http_contract.active_projection(dual), active)
        with self.assertRaises(ValueError):
            http_contract.active_projection(active)
        for mutation in [retained[1:], retained + [legacy[0]], retained + [["alias/"]]]:
            changed = active | {"routes": mutation}
            self.assertTrue(
                compatibility.changed_path(
                    http_contract.active_projection(dual), changed
                )
            )

    def test_missing_protected_commit_blocks_without_running_only_active(self):
        from contextlib import nullcontext

        with (
            patch(
                "compatibility.original", side_effect=[nullcontext(), OSError()]
            ) as source,
            patch("http_contract.exercise") as exercise,
        ):
            (stage,) = http_contract.check(verify.ROOT, verify.REFERENCE)
            self.assertEqual(stage.outcome, "blocked")
            source.assert_called_with(verify.ROOT, retirement.PROTECTED)
            exercise.assert_not_called()
