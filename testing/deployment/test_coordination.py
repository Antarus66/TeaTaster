"""Cancellation, races and access boundaries without provider credentials."""

import sys
import unittest
from unittest.mock import Mock, patch

from test_controller import Ledger
from test_provider_bindings import ACCOUNT
import evidence_policy
import recovery
from release_store import Coordination


class Exclusion(unittest.TestCase):
    def setUp(self):
        self.ledger = Ledger()
        self.s3 = self.ledger.s3
        self.slots = Coordination(self.s3, "protected", "tea", ACCOUNT)
        self.slots.initialize()

    def test_only_one_can_enter_and_old_etag_never_works_again(self):
        for slot in self.slots.SLOTS:
            previous = self.slots.available(slot)
            with self.slots.hold(slot, "10"):
                for other in self.slots.SLOTS:
                    with self.assertRaises(ValueError), self.slots.hold(other, "11"):
                        self.fail("Overlapping work")
            with self.assertRaises(ValueError):
                self.slots.write(slot, self.slots.free(slot), etag=previous)
        for call in self.s3.mock_calls:
            self.assertEqual(call.kwargs["ExpectedBucketOwner"], ACCOUNT)

    def test_crossed_claims_before_peer_read(self):
        original = self.ledger.put
        raced = []

        def write(**kwargs):
            result = original(**kwargs)
            if not raced:
                raced.append(True)
                with self.assertRaises(ValueError), self.slots.hold("backup", "11"):
                    self.fail("Backup entered during release claim")
            return result

        self.s3.put_object.side_effect = write
        with self.slots.hold("release", "10"):
            self.assertTrue(raced)

    def test_cancelled_worker_stays_claimed(self):
        with self.assertRaises(InterruptedError), self.slots.hold("drill", "10"):
            raise InterruptedError
        for other in self.slots.SLOTS:
            with self.assertRaises(ValueError), self.slots.hold(other, "11"):
                self.fail("Unreconciled operation")
        self.assertEqual(self.slots.read("drill")[0]["run"], "10")
        with self.assertRaises(ValueError):
            self.slots.initialize()

    def test_unknown_or_corrupt_peer_cannot_be_ignored_or_recreated(self):
        key = self.slots.path("release")
        self.ledger.rows[key]["ChecksumSHA256"] = "corrupt"
        with self.assertRaises(ValueError), self.slots.hold("drill", "10"):
            self.fail("Invalid checksum")
        del self.ledger.rows[key]
        with self.assertRaises(KeyError), self.slots.hold("backup", "11"):
            self.fail("Missing peer")
        self.assertNotIn(key, self.ledger.rows)
        self.slots.available("backup")
        self.slots.available("drill")

    def test_stale_unlock_never_overwrites_new_holder(self):
        with self.assertRaises(ValueError), self.slots.hold("release", "10"):
            _, etag, _ = self.slots.read("release")
            self.slots.write(
                "release", self.slots.free("release") | {"run": "13"}, etag=etag
            )
        self.assertEqual(self.slots.read("release")[0]["run"], "13")

    def test_protected_entrypoint_checks_before_credentials_or_restore(self):
        sdk = Mock()
        sdk.client.return_value = self.s3
        settings = dict(
            BACKUP_BUCKET="copies",
            NEON_HOST="ep-example.eu-central-1.aws.neon.tech",
            TEA_RELEASE_BUCKET="protected",
            TEA_SERVICE="tea",
            TEA_AWS_ACCOUNT=ACCOUNT,
            GITHUB_RUN_ID="11",
        )
        with (
            patch.dict("os.environ", settings, clear=True),
            patch.dict(sys.modules, {"boto3": sdk}),
            patch.object(recovery, "recover") as work,
        ):
            for operation in ("backup", "drill"):
                with patch.object(sys, "argv", ["recovery.py", operation]):
                    with (
                        self.slots.hold("release", "10"),
                        self.assertRaises(ValueError),
                    ):
                        recovery.main()
                    work.assert_not_called()
                    recovery.main()
                    self.assertEqual(work.call_args.args[0], operation)
                    work.reset_mock()
        self.assertTrue(all(call.args == ("s3",) for call in sdk.client.call_args_list))

    def test_recovery_permissions_never_reach_release_records(self):
        fragments = evidence_policy.render("protected", "tea")
        for slot in self.slots.SLOTS:
            rules = fragments["coordinate-" + slot]["Statement"]
            allowed = [r for r in rules if r["Effect"] == "Allow"]
            self.assertEqual(len(allowed), 3)
            _, read, write = allowed
            base = "arn:aws:s3:::protected/coordination/tea/"
            self.assertEqual(
                read["Resource"], [base + op + ".json" for op in self.slots.SLOTS]
            )
            self.assertEqual(write["Resource"], [base + slot + ".json"])
            self.assertEqual(write["Condition"]["Null"], {"s3:if-match": "false"})
