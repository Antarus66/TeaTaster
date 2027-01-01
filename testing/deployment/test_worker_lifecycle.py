import io
import hashlib
import json
import unittest
from types import SimpleNamespace

from deployment.provider import worker_lifecycle as worker


def meta(service):
    return SimpleNamespace(region_name="eu-central-1", endpoint_url=f"https://{service}.eu-central-1.amazonaws.com", config=SimpleNamespace(ignore_configured_endpoint_urls=True, retries={"total_max_attempts": 1}, connect_timeout=2, read_timeout=3))


class Store:
    meta = meta("s3")
    def __init__(self, ready, plan):
        self.ready = ready
        self.plan = json.dumps(plan).encode()
        self.claimed = False

    def get_object(self, **kwargs):
        if "VersionId" in kwargs:
            return {"VersionId": "v1", "ServerSideEncryption": "AES256", "Body": io.BytesIO(self.plan)}
        return {"ServerSideEncryption": "AES256", "Body": io.BytesIO(json.dumps(self.ready).encode())}

    def put_object(self, **kwargs):
        if self.claimed:
            raise RuntimeError("precondition")
        assert kwargs["IfNoneMatch"] == "*"
        self.claimed = True


class EC2:
    meta = meta("ec2")
    def __init__(self):
        self.calls = 0

    def run_instances(self, **kwargs):
        self.calls += 1
        raise TimeoutError("lost response")


class STS:
    meta = meta("sts")
    def get_caller_identity(self):
        return {"Account": "123456789012", "Arn": "arn:aws:sts::123456789012:assumed-role/supervisor/session"}


class WorkerLifecycleTests(unittest.TestCase):
    def fixture(self):
        plan = dict(account="123456789012", service="tea", run="123", operation="backup", token="a" * 32, template="lt-" + "a" * 17, version="1", issued=1, expires=10)
        digest = hashlib.sha256(json.dumps(plan).encode()).hexdigest()
        return plan, digest

    def test_lost_launch_response_consumes_claim(self):
        plan = dict(account="123456789012", service="tea", run="123", operation="backup", token="a" * 32, template="lt-" + "a" * 17, version="1", issued=1, expires=100)
        digest = hashlib.sha256(json.dumps(plan).encode()).hexdigest()
        ready = dict(plan=digest, service="tea", run="123", operation="backup", issued=1, expires=100)
        store, ec2 = Store(ready, plan), EC2()
        args = dict(s3=store, ec2=ec2, sts=STS(), account=plan["account"], role="supervisor", plan_pin=("plan", "v1", digest), bucket="bucket", ready_key="ready", claim_prefix="claims", clock=lambda: 2, readback=lambda *_: True)
        for _ in range(2):
            with self.assertRaises(worker.Unconfirmed):
                worker.launch(**args)
        self.assertEqual(ec2.calls, 1)

    def test_failed_live_check_does_not_claim(self):
        plan = dict(account="123456789012", service="tea", run="123", operation="backup", token="a" * 32, template="lt-" + "a" * 17, version="1", issued=1, expires=100)
        digest = hashlib.sha256(json.dumps(plan).encode()).hexdigest()
        store = Store({}, plan)
        with self.assertRaises(worker.Unconfirmed):
            worker.launch(s3=store, ec2=EC2(), sts=STS(), account=plan["account"], role="supervisor", plan_pin=("plan", "v1", digest), bucket="bucket", ready_key="ready", claim_prefix="claims", clock=lambda: 2, readback=lambda *_: False)
        self.assertFalse(store.claimed)

    def test_watchdog_terminates_and_verifies(self):
        plan, digest = self.fixture()
        store = Store({}, plan)
        now = [2]
        class WatchEC2:
            meta = meta("ec2")
            def __init__(self):
                self.terminated = False
            def describe_instances(self, **kwargs):
                if "Filters" in kwargs and now[0] < 10:
                    return {"Reservations": []}
                instance = {"InstanceId": "i-" + "1" * 17, "ClientToken": plan["token"], "LaunchTemplate": {"LaunchTemplateId": plan["template"], "Version": "1"}, "Tags": [{"Key": "TeaService", "Value": "tea"}, {"Key": "TeaRun", "Value": "123"}, {"Key": "TeaOperation", "Value": "backup"}], "MetadataOptions": {"HttpTokens": "required"}, "State": {"Name": "terminated" if self.terminated else "running"}}
                return {"Reservations": [{"OwnerId": plan["account"], "Instances": [instance]}]}
            def terminate_instances(self, **kwargs):
                self.terminated = True
        ec2 = WatchEC2()
        receipt = worker.watchdog(s3=store, ec2=ec2, sts=STS(), account=plan["account"], role="supervisor", plan_pin=("plan", "v1", digest), bucket="bucket", ready_key="ready", clock=lambda: now[0], remaining=lambda: 200000, wait=lambda seconds: now.__setitem__(0, now[0] + seconds), readback=lambda *_: True)
        self.assertEqual(receipt["state"], "terminated")
        self.assertTrue(worker.confirm_cleanup(receipt=receipt, plan=plan, digest=digest, ec2=ec2, check_resources=lambda *_: True))
        with self.assertRaises(worker.Unconfirmed):
            worker.confirm_cleanup(receipt=receipt, plan=plan, digest=digest, ec2=ec2, check_resources=lambda *_: False)

    def test_wrong_role_is_denied_before_ready(self):
        plan, digest = self.fixture()
        store = Store({}, plan)
        with self.assertRaises(worker.Unconfirmed):
            worker.watchdog(s3=store, ec2=EC2(), sts=STS(), account=plan["account"], role="wrong", plan_pin=("plan", "v1", digest), bucket="bucket", ready_key="ready", clock=lambda: 2, remaining=lambda: 200000, wait=lambda _: None, readback=lambda *_: True)
        self.assertFalse(store.claimed)


if __name__ == "__main__":
    unittest.main()
