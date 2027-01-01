import unittest
from unittest.mock import Mock, patch

from test_maintenance_worker import relay
from provider import worker_cleanup as cleanup, worker_lifecycle


class Missing(Exception):
    def __init__(self, code):
        self.response = {"Error": {"Code": code}}


class CleanupTests(unittest.TestCase):
    def setUp(self):
        self.plan = {
            "issued": 1,
            "expires": 50,
            "account": "123456789012",
            "operation": "backup",
            "token": "a" * 32,
        }
        self.digest = "a" * 64
        self.instance = "i-" + "1" * 17
        self.inventory = dict(
            plan=self.digest,
            instance=self.instance,
            volumes=["vol-" + "2" * 17],
            interfaces=["eni-" + "3" * 17],
            access_deadline=50,
            complete=True,
        )
        self.receipt = dict(
            plan=self.digest, instance=self.instance, state="terminated"
        )
        self.ec2 = Mock()
        self.ec2.describe_volumes.side_effect = Missing("InvalidVolume.NotFound")
        self.ec2.describe_network_interfaces.side_effect = Missing(
            "InvalidNetworkInterfaceID.NotFound"
        )
        self.args = dict(
            s3=Mock(),
            ec2=self.ec2,
            sts=Mock(),
            account="1",
            plan_pin=("x", "y", self.digest),
            bucket="b",
            inventory_pin=("p/inventory.json", "iv", relay.digest(self.inventory)),
            policy_check=lambda _: 50,
            receipt_pin=("p/termination.json", "rv", relay.digest(self.receipt)),
            clock=lambda: 60,
            readback=Mock(return_value=True),
        )

    def run_verify(self):
        with (
            patch.object(
                worker_lifecycle,
                "_prepare",
                return_value=(self.plan, self.digest, {}, "p/"),
            ),
            patch.object(worker_lifecycle, "_active") as active,
            patch.object(
                worker_lifecycle,
                "_instances",
                return_value={
                    "InstanceId": self.instance,
                    "State": {"Name": "terminated"},
                },
            ),
            patch.object(
                relay,
                "load",
                side_effect=[(self.inventory, "iv"), (self.receipt, "rv")],
            ),
        ):
            result = cleanup.verify(**self.args)
            self.assertEqual(active.call_count, 2)
            return result

    def test_confirmed_absence(self):
        self.assertEqual(self.run_verify()["cleanup"], "verified")

    def test_expired_credentials_are_required(self):
        self.args["clock"] = lambda: 49
        with self.assertRaises(worker_lifecycle.Unconfirmed):
            self.run_verify()

    def test_permission_denial_does_not_prove_absence(self):
        self.ec2.describe_volumes.side_effect = Missing("UnauthorizedOperation")
        with self.assertRaises(worker_lifecycle.Unconfirmed):
            self.run_verify()

    def test_existing_interface_blocks(self):
        self.ec2.describe_network_interfaces.side_effect = None
        with self.assertRaises(worker_lifecycle.Unconfirmed):
            self.run_verify()

    def test_inventory_denies_unverified_policy(self):
        with (
            patch.object(
                worker_lifecycle,
                "_prepare",
                return_value=(self.plan, self.digest, {}, "p/"),
            ),
            patch.object(worker_lifecycle, "_active"),
        ):
            with self.assertRaises(worker_lifecycle.Unconfirmed):
                cleanup.capture(
                    s3=Mock(),
                    ec2=self.ec2,
                    sts=Mock(),
                    account="1",
                    plan_pin=("x", "y", self.digest),
                    bucket="b",
                    clock=lambda: 60,
                    readback=Mock(),
                    policy_check=lambda _: False,
                )


if __name__ == "__main__":
    unittest.main()
