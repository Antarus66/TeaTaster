"""Check the reviewed membership extension without replacing history."""

import json
from copy import deepcopy
from pathlib import Path
from unittest import TestCase

import compatibility
import czech_contract
import membership_contract
import password_contract
import profile_contract
import retirement
import terms_contract
import v1_contract
import v2_contract
import wheel_contract


class MembershipContractTests(TestCase):
    def test_overlay_preserves_original_and_requires_membership(self):
        root = Path(__file__).resolve().parents[1]
        _, original = compatibility.load_reference(root / "reference")
        expected = v1_contract.expected_schema(czech_contract.expected_schema(original))
        active = retirement.active_schema(v2_contract.expected_schema(expected))
        previous = password_contract.extend_schema(
            profile_contract.extend_schema(
                wheel_contract.extend_schema(terms_contract.extend_schema(active))
            )
        )
        untouched = deepcopy(previous)
        result = membership_contract.extend_schema(previous)
        self.assertEqual(previous, untouched)
        account = result["components"]["schemas"]["Account"]
        self.assertIn("membership", account["required"])
        self.assertIn("/api/v2/admin/memberships/members/", result["paths"])
        self.assertEqual(len(result["paths"]) - len(previous["paths"]), 13)

    def test_overlay_rejects_modified_review_artifact(self):
        file = Path(membership_contract.__file__).with_name("membership_schema.json")
        contents = json.loads(file.read_text())
        self.assertEqual(len(contents["paths"]), 13)
        self.assertEqual(len(contents["components"]), 36)
        self.assertEqual(
            membership_contract.fingerprint(file.read_bytes()),
            membership_contract.DIGEST,
        )
