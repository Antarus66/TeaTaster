"""Only one synthetic, owned Lightsail service can be changed."""

from copy import deepcopy
import unittest
from unittest.mock import Mock, patch

import isolated_lightsail as lab

ACCOUNT = "123456789012"
NAME = "tea-probe-" + "0" * 16
URL = f"https://{NAME}.example.eu-central-1.cs.amazonlightsail.com/"


class Service:
    class exceptions:
        class NotFoundException(Exception):
            pass

    def __init__(self):
        self.tier = dict(name="nano", isActive=True, price=7)
        self.row = None
        self.submissions = []
        self.deleted = []
        self.lost = ""

    def get_container_service_powers(self):
        return dict(powers=[self.tier])

    def get_container_services(self, *, serviceName):
        if not self.row:
            raise self.exceptions.NotFoundException()
        if serviceName != self.row["containerServiceName"]:
            raise AssertionError
        return dict(containerServices=[deepcopy(self.row)])

    def create_container_service(self, *, serviceName, power, scale, tags, deployment):
        if self.row:
            raise AssertionError
        self.row = dict(
            containerServiceName=serviceName,
            tags=tags,
            arn=f"arn:aws:lightsail:eu-central-1:{ACCOUNT}:ContainerService/123",
            url=URL.replace(NAME, serviceName),
            power=power,
            scale=scale,
            state="RUNNING",
            isDisabled=False,
        )
        self.create_container_service_deployment(serviceName=serviceName, **deployment)
        if self.lost == "create":
            raise TimeoutError

    def create_container_service_deployment(self, *, serviceName, **spec):
        if self.row["containerServiceName"] != serviceName:
            raise AssertionError
        self.submissions.append((serviceName, deepcopy(spec)))
        self.row["currentDeployment"] = dict(
            version=len(self.submissions), state="ACTIVE", **spec
        )
        if self.lost == "deploy" and len(self.submissions) == 2:
            raise TimeoutError

    def delete_container_service(self, *, serviceName):
        self.deleted.append(serviceName)
        self.row = None
        if self.lost == "delete":
            raise TimeoutError


class RehearsalTests(unittest.TestCase):
    def setUp(self):
        self.api = Service()
        sts = Mock()
        sts.get_caller_identity.return_value = {"Account": ACCOUNT}
        self.client = {"sts": sts, "lightsail": self.api}.__getitem__
        self.lab = lab.Rehearsal(self.client, ACCOUNT)
        self.now = 0

        def advance(seconds):
            self.now += seconds

        self.samples = self.enterContext(patch.object(lab, "sample"))
        self.report = self.enterContext(patch.object(lab, "report"))
        self.enterContext(patch.object(lab.time, "sleep", side_effect=advance))
        self.enterContext(
            patch.object(lab.time, "monotonic", side_effect=lambda: self.now)
        )

    def test_explicit_reversal_and_observed_outage(self):
        self.samples.side_effect = [1, 1, 1, 1, 1, 0, 0, 2, 2, 2, 2, 2, 1, 1, 1]
        self.lab.run()
        name = self.lab.name
        self.assertRegex(name, lab.NAME)
        self.assertEqual(
            self.api.submissions, [(name, lab.deployment(name, n)) for n in (1, 2, 1)]
        )
        self.assertEqual(self.api.deleted, [name])
        self.assertIsNone(self.api.row)
        self.assertEqual(
            [
                c.kwargs["sampled_outage"]
                for c in self.report.call_args_list
                if "deployment" in c.kwargs
            ],
            [None, 2.0, 0.0],
        )
        self.report.assert_any_call(service=name, absent=True)

    def test_account_cost_and_name_guard(self):
        with self.assertRaises(ValueError):
            lab.Rehearsal(self.client, "999999999999")
        with self.assertRaises(ValueError):
            lab.deployment("teawheel", 1)
        self.api.tier["price"] = 8
        with self.assertRaises(ValueError):
            self.lab.run()
        self.assertFalse(self.api.submissions or self.api.deleted)

    def test_foreign_resource_never_deleted(self):
        self.api.create_container_service(
            serviceName=self.lab.name,
            power="nano",
            scale=1,
            tags=[],
            deployment=lab.deployment(self.lab.name, 1),
        )
        with self.assertRaises(ValueError):
            self.lab.run()
        with self.assertRaises(ValueError):
            self.lab.cleanup()
        self.assertFalse(self.api.deleted)

    def test_create_response_lost(self):
        self.api.lost = "create"
        with self.assertRaises(TimeoutError):
            self.lab.run()
        self.assertEqual(self.api.deleted, [self.lab.name])

    def test_denied_cleanup_is_reported_as_unresolved(self):
        self.api.delete_container_service = Mock(side_effect=PermissionError)
        self.samples.side_effect = KeyboardInterrupt
        with patch.object(lab, "CLEANUP", 10), self.assertRaises(TimeoutError):
            self.lab.run()
        self.assertIsNotNone(self.api.row)
        self.assertFalse(
            any(c.kwargs.get("absent") for c in self.report.call_args_list)
        )

    def test_changed_arn_never_deleted(self):
        def replaced(*args):
            self.api.row["arn"] += "-new"
            raise TimeoutError

        self.samples.side_effect = replaced
        with self.assertRaises(ValueError):
            self.lab.run()
        self.assertFalse(self.api.deleted)

    def test_deploy_response_lost(self):
        self.api.lost = "deploy"
        self.samples.return_value = 1
        with self.assertRaises(TimeoutError):
            self.lab.run()
        self.assertEqual(len(self.api.submissions), 2)
        self.assertEqual(self.api.deleted, [self.lab.name])

    def test_signalled_cleanup_and_delete_response_lost(self):
        self.api.lost = "delete"
        self.samples.side_effect = InterruptedError
        with self.assertRaises(InterruptedError):
            self.lab.run()
        self.assertEqual(self.api.deleted, [self.lab.name])
        self.report.assert_any_call(service=self.lab.name, absent=True)

    def test_stale_origin_fails_with_cleanup(self):
        self.samples.return_value = 1
        with patch.object(lab, "LIMIT", 14), self.assertRaises(TimeoutError):
            self.lab.run()
        self.assertEqual(len(self.api.submissions), 2)
        self.assertEqual(self.api.deleted, [self.lab.name])

    def test_drift_blocks_next_operation(self):
        def change():
            self.api.row["currentDeployment"]["containers"]["probe"]["image"] = (
                "nginx:latest"
            )
            return 1

        self.samples.side_effect = lambda *a: change()
        with self.assertRaises(ValueError):
            self.lab.run()
        self.assertEqual(len(self.api.submissions), 1)
        self.assertEqual(self.api.deleted, [self.lab.name])


class ProbeTests(unittest.TestCase):
    @patch.object(lab, "HTTPSConnection")
    def test_no_arbitrary_host_or_redirect(self, connect):
        for url in (
            URL.replace(NAME, "teawheel"),
            URL + "more",
            URL.replace("https:", "http:"),
            URL.replace("eu-central-1", "us-east-1"),
        ):
            with self.assertRaises(ValueError):
                lab.sample(NAME, url)
        connect.assert_not_called()
        response = connect.return_value.getresponse.return_value
        response.status = 302
        self.assertEqual(lab.sample(NAME, URL), 0)
        connect.assert_called_once()
        connect.return_value.close.assert_called_once()

    @patch.object(lab, "HTTPSConnection")
    def test_exact_secure_probe(self, connect):
        response = connect.return_value.getresponse.return_value
        response.status = 200
        response.read.return_value = f"{NAME}-v2".encode()
        self.assertEqual(lab.sample(NAME, URL), 2)
        response.read.return_value += b"extra"
        with self.assertRaises(ValueError):
            lab.sample(NAME, URL)
        response.read.side_effect = TimeoutError
        self.assertEqual(lab.sample(NAME, URL), 0)
