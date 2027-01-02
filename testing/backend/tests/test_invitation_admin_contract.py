"""Check that invitation review extends the existing issuance contract."""

import json
from copy import deepcopy
from pathlib import Path
from unittest import TestCase

import invitation_admin_contract
import membership_contract


class InvitationAdminContractTests(TestCase):
    def test_digest_and_scope(self):
        file = Path(invitation_admin_contract.__file__).with_name(
            "invitation_admin_schema.json"
        )
        data = json.loads(file.read_text())
        self.assertEqual(len(data["paths"]), 2)
        self.assertEqual(len(data["components"]), 6)
        self.assertEqual(
            invitation_admin_contract.fingerprint(file.read_bytes()),
            invitation_admin_contract.DIGEST,
        )

    def test_unchanged_issuance_is_required(self):
        path = "/api/v2/admin/memberships/invitations/"
        file = Path(membership_contract.__file__).with_name("membership_schema.json")
        membership = json.loads(file.read_text())
        old = {
            "paths": deepcopy(membership["paths"]),
            "components": {"schemas": deepcopy(membership["components"])},
        }
        old["paths"][path]["post"]["operationId"] = "unexpected"
        with self.assertRaises(ValueError):
            invitation_admin_contract.extend_schema(old)
