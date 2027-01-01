import io
import json
import unittest

from deployment.provider import worker_lifecycle as worker


class Store:
    def __init__(self, ready):
        self.ready = ready
        self.claimed = False

    def get_object(self, **kwargs):
        return {"ServerSideEncryption": "AES256", "Body": io.BytesIO(json.dumps(self.ready).encode())}

    def put_object(self, **kwargs):
        if self.claimed:
            raise RuntimeError("precondition")
        assert kwargs["IfNoneMatch"] == "*"
        self.claimed = True


class EC2:
    def __init__(self):
        self.calls = 0

    def run_instances(self, **kwargs):
        self.calls += 1
        raise TimeoutError("lost response")


class WorkerLifecycleTests(unittest.TestCase):
    def test_lost_launch_response_consumes_claim(self):
        plan = dict(account="123456789012", service="tea", run="123", operation="backup", token="a" * 32, template="lt-" + "a" * 17, version="1", issued=1, expires=100)
        digest = "b" * 64
        ready = dict(plan=digest, service="tea", run="123", operation="backup", issued=1, expires=100)
        store, ec2 = Store(ready), EC2()
        args = dict(s3=store, ec2=ec2, plan=plan, digest=digest, bucket="bucket", ready_key="ready", claim_prefix="claims", clock=lambda: 2, readback=lambda *_: True)
        for _ in range(2):
            with self.assertRaises(worker.Unconfirmed):
                worker.launch(**args)
        self.assertEqual(ec2.calls, 1)

    def test_failed_live_check_does_not_claim(self):
        store = Store({})
        with self.assertRaises(worker.Unconfirmed):
            worker.launch(s3=store, ec2=EC2(), plan={"issued": 1, "expires": 100}, digest="b" * 64, bucket="bucket", ready_key="ready", claim_prefix="claims", clock=lambda: 2, readback=lambda *_: False)
        self.assertFalse(store.claimed)


if __name__ == "__main__":
    unittest.main()
