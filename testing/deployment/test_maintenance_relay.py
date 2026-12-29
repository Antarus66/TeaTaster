"""Rehearse durable handoffs against the controller's actual release ledger."""

from datetime import datetime, timezone
import json
import unittest
from unittest.mock import Mock, patch

from test_controller import Ledger, REV
from test_provider_layer import ACCOUNT, job_targets
from provider import job, relay
from release_store import Store, Lease

DB = "a" * 64
IMAGE = "sha256:" + "b" * 64
RUN = "17"


class Maintenance(unittest.TestCase):
    def setUp(self):
        self.now = 2000
        self.enterContext(patch("time.time", side_effect=lambda: self.now))
        self.ledger = Ledger()
        self.s3 = self.ledger.s3
        self.s3.list_objects_v2.side_effect = self.listing
        self.store = Store(self.s3, "tea-private", "tea")
        self.store.initialize()
        self.lease = Lease(
            self.store,
            dict(
                run=RUN,
                actor="7629380",
                candidate="",
                revision=REV,
                action="prepare",
                issued=datetime.fromtimestamp(self.now, timezone.utc).isoformat(),
            ),
        )
        self.enterContext(self.lease.hold())
        self.gate = dict(
            host="teawheel.com", deployment="f" * 64, mode="closed", version=1
        )
        self.edge = Mock()
        self.edge.describe_key_value_store.return_value = {"ETag": "1"}
        self.edge.get_key.side_effect = lambda **kw: dict(Value=json.dumps(self.gate))
        self.client = {"s3": self.s3, "cloudfront-keyvaluestore": self.edge}.__getitem__
        self.target = dict(ExpectedBucketOwner=ACCOUNT, Bucket="tea-private")
        self.record = dict(
            service="tea",
            revision=REV,
            configuration="d" * 64,
            operation="backup",
            observed=1900,
            expires=2500,
            data=dict(
                database=DB,
                mode="initial",
                relay=dict(
                    bucket="tea-private",
                    edge=f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/sample",
                ),
            ),
        )
        self.args = [RUN, relay.digest((self.gate, "1")), DB]
        self.execute = Mock(return_value={"empty": True})

    def listing(self, Prefix, MaxKeys, **kw):
        self.assertEqual(kw, self.target)
        self.assertEqual(MaxKeys, 1)
        rows = [dict(Key=k) for k in self.ledger.rows if k.startswith(Prefix)]
        return dict(IsTruncated=False, KeyCount=len(rows), Contents=rows)

    def call(self, stage, *args):
        handler = job.OPERATIONS[self.record["operation"]][1]
        return handler(self.record, [stage, *self.args, *args], self.client, ACCOUNT)

    def consume(self):
        relay.consume(self.record, RUN, self.client, ACCOUNT, self.execute)

    def test_exact_inventory(self):
        self.assertEqual(
            job.OPERATIONS.keys(),
            (job_targets("tea-prepare") | job_targets("tea-admission")).keys(),
        )

    def test_once_only_and_bounded_worker(self):
        self.assertEqual(self.call("submit", RUN), "pending")
        self.assertEqual(self.call("poll", RUN), "pending")
        with self.assertRaises(ValueError):
            self.call("submit", RUN)
        self.now += 5
        self.consume()
        worker, args, *_ = self.execute.call_args.args
        self.assertEqual(args, [RUN])
        self.assertNotIn("relay", worker["data"])
        self.assertEqual(worker["expires"], 2180)
        self.assertEqual(self.call("poll", RUN), {"empty": True})
        with self.assertRaises(ValueError):
            self.consume()
        self.execute.assert_called_once()
        self.now = 2180
        with self.assertRaises(ValueError):
            self.call("poll", RUN)

    def test_changed_gate_or_source_blocks_claim(self):
        self.call("submit", RUN)
        self.gate["mode"] = "test"
        with self.assertRaises(ValueError):
            self.consume()
        self.gate["mode"] = "closed"
        self.record["configuration"] = "0" * 64
        with self.assertRaises(ValueError):
            self.consume()
        self.execute.assert_not_called()

    def test_new_lock_version_blocks_claim(self):
        self.call("submit", RUN)
        lock, tag, _ = self.store.read("state")
        self.store.write("state", lock, etag=tag)
        with self.assertRaises(ValueError):
            self.consume()
        self.execute.assert_not_called()

    def test_changed_gate_after_work_leaves_an_irrevocable_claim(self):
        self.call("submit", RUN)

        def fail(*args):
            self.gate["mode"] = "test"
            return {"empty": True}

        self.execute.side_effect = fail
        with self.assertRaises(ValueError):
            self.consume()
        self.gate["mode"] = "closed"
        with self.assertRaises(ValueError):
            self.consume()
        self.execute.assert_called_once()
        self.assertEqual(self.call("poll", RUN), "pending")

    def test_snapshot_cannot_claim_initial_exception(self):
        self.record["data"]["mode"] = "snapshot"
        self.call("submit", RUN)
        with self.assertRaises(ValueError):
            self.consume()
        self.assertEqual(self.call("poll", RUN), "pending")

    def test_setup_binds_database_gate_and_registry(self):
        self.record["operation"] = "migrate"
        self.record["data"]["relay"]["registry_digest"] = IMAGE
        args = [":tea.api.1", IMAGE, RUN]
        for i, bad in enumerate([":wrong.api.1", "sha256:" + "e" * 64, "22"]):
            mutated = args.copy()
            mutated[i] = bad
            with self.assertRaises(ValueError):
                self.call("submit", *mutated)
        for i in [1, 2]:
            with (
                patch.object(self, "args", self.args.copy()),
                self.assertRaises(ValueError),
            ):
                self.args[i] = "7" * 64
                self.call("submit", *args)
        self.call("submit", *args)
        self.execute.return_value = True
        self.consume()
        self.assertIs(self.call("poll", *args), True)

    def drain_request(self, nonce):
        self.record["operation"] = "drain"
        data = self.record["data"]
        data.pop("mode", None)
        data["locations"] = ["prague", "frankfurt"]
        self.assertEqual(self.call("submit", nonce), "pending")
        self.assertEqual(self.call("poll", nonce), "pending")
        path = f"maintenance/tea/{RUN}/drain/{nonce}/"
        req, ver = relay.load(self.s3, self.target, path + "request.json")
        self.now += 1
        return path + "result.json", dict(
            request=relay.digest(req),
            version=ver,
            observed=self.now,
            database=DB,
            locations=dict.fromkeys(data["locations"], 503),
            active_writers=[],
            running_jobs=[],
        )

    def test_cleanup_needs_an_independent_post_close_observation(self):
        first, second = "1" * 32, "2" * 32
        key, proof = self.drain_request(first)
        relay.create(self.s3, self.target, key, proof)
        self.assertIs(self.call("poll", first), True)
        key, _ = self.drain_request(second)
        relay.create(self.s3, self.target, key, proof | dict(observed=self.now))
        with self.assertRaises(ValueError):
            self.call("poll", second)

    def test_drain_rejects_stale_incomplete_or_busy_results(self):
        for i, drift in enumerate(
            [
                dict(observed=2000),
                dict(locations={"prague": 503}),
                dict(active_writers=["writer"]),
                dict(running_jobs=["job"]),
                dict(version="other"),
            ]
        ):
            nonce = f"{i:032x}"
            key, proof = self.drain_request(nonce)
            relay.create(self.s3, self.target, key, proof | drift)
            with self.assertRaises(ValueError):
                self.call("poll", nonce)
        self.now += 60
        with self.assertRaises(ValueError):
            self.call("poll", nonce)
