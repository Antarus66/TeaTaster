"""Read the actual relay challenge, probe fake edges and poll a real receipt."""

import json
import unittest
from datetime import datetime, timezone
from io import BytesIO
from unittest.mock import Mock, patch

import test_maintenance_relay as fixture
from test_edge_jobs import page, response

from provider import edge_jobs, relay, traffic_publisher as traffic

EVENT = {"run": fixture.RUN, "nonce": fixture.CHALLENGE}
ACCOUNT = fixture.ACCOUNT


def arn(role, region="eu-central-1"):
    return f"arn:aws:lambda:{region}:{ACCOUNT}:function:tea-traffic-p-{role}:5"


class TrafficPublisher(unittest.TestCase):
    def setUp(self):
        f = self.fixture = fixture.Maintenance()
        self.addCleanup(f.doCleanups)
        f.setUp()
        self.key, self.expected = f.drain_request(fixture.CHALLENGE)
        source = f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/jobs/p/drain"
        self.locations = {
            "prague": arn("probe", "eu-west-1"),
            "frankfurt": arn("probe"),
        }
        self.env = {
            "TEA_RELEASE_BUCKET": "tea-private",
            "TEA_JOB_OPERATION": "drain",
            "TEA_SERVICE": "tea",
            "TEA_JOB_SOURCE_ARN": source,
            "TEA_JOB_SOURCE_VERSION": "3",
            "TEA_JOB_SOURCE_SHA256": relay.digest(f.record),
            "TEA_CONFIGURATION_SHA256": f.record["configuration"],
            "TEA_REVISION": f.record["revision"],
            "TEA_PUBLISHER_VERSION_ARN": arn("publisher"),
            "TEA_ACTIVITY_VERSION_ARN": arn("activity"),
            "TEA_TRAFFIC_LOCATIONS": json.dumps(self.locations),
        }
        self.parameter = {
            "ARN": source,
            "Version": 3,
            "Type": "SecureString",
            "LastModifiedDate": datetime.fromtimestamp(1901, timezone.utc),
            "Value": relay.encode(f.record).decode(),
        }
        self.ssm = Mock()
        self.ssm.get_parameter.return_value = {"Parameter": self.parameter}
        f.edge.describe_key_value_store.return_value.update(
            Status="READY", KvsARN=f.record["data"]["relay"]["edge"], ItemCount=1
        )
        f.edge.get_key.side_effect = lambda **kw: {
            "Value": json.dumps(f.gate),
            "Key": "admission",
        }
        self.https = self.enterContext(patch.object(edge_jobs, "HTTPSConnection"))
        self.https.return_value.getresponse.side_effect = lambda: response()
        self.activity = self.expected.copy()
        del self.activity["locations"]
        self.called = []

    def client(self, name, region=None):
        if name == "lambda":
            return Mock(invoke=lambda **kw: self.invoke(region, **kw))
        if name == "sts":
            return Mock(get_caller_identity=lambda: {"Account": ACCOUNT})
        if name == "ssm":
            return self.ssm
        return self.fixture.client(name)

    def invoke(self, region, FunctionName, InvocationType, Payload):
        self.assertEqual(region, FunctionName.split(":")[3])
        self.assertEqual(InvocationType, "RequestResponse")
        self.assertEqual(json.loads(Payload), EVENT)
        self.called.append(FunctionName)
        if FunctionName == arn("activity"):
            row = self.activity
        else:
            env = self.env | {"TEA_PUBLISHER_VERSION_ARN": FunctionName}
            row = traffic.execute(EVENT, env, self.client, FunctionName)
        return {
            "StatusCode": 200,
            "ExecutedVersion": "5",
            "Payload": BytesIO(relay.encode(row)),
        }

    def publish(self, event=EVENT):
        return traffic.execute(event, self.env, self.client, arn("publisher"))

    def test_roundtrip_typed_observations_and_immutable_result(self):
        f = self.fixture
        result = self.publish()
        self.assertEqual(self.called, [*self.locations.values(), arn("activity")])
        self.assertEqual(self.https.call_count, 2)
        self.assertEqual(
            relay.load(f.s3, f.target, self.key), (self.expected, result["version"])
        )
        self.assertIs(f.call("poll", fixture.CHALLENGE), True)
        with self.assertRaises(ValueError):
            self.publish()

    def test_event_cannot_supply_a_verdict_or_target(self):
        for changes in (
            {"result": self.expected},
            {"locations": []},
            {"run": "0"},
            {"nonce": "../other"},
            {"activity": True},
        ):
            with self.subTest(changes=changes), self.assertRaises(ValueError):
                self.publish(EVENT | changes)
        self.assertFalse(self.called)
        self.ssm.get_parameter.assert_not_called()

    def test_reject_untrusted_or_duplicate_locations(self):
        for value in (
            arn("probe"),
            arn("publisher", "eu-west-1"),
            arn("probe", "eu-west-1").replace(ACCOUNT, "000000000000"),
            arn("probe", "eu-west-1").replace(":5", ":latest"),
        ):
            locations = self.locations | {"prague": value}
            self.env["TEA_TRAFFIC_LOCATIONS"] = json.dumps(locations)
            with self.subTest(value=value), self.assertRaises(ValueError):
                self.publish()
        self.assertNotIn(self.key, self.fixture.ledger.rows)

    def test_denied_wrong_lambda_version_or_function_error(self):
        invoke = self.invoke
        for changes in (
            {"ExecutedVersion": "6"},
            {"FunctionError": "Unhandled"},
            {"StatusCode": 202},
        ):

            def wrong(*args, **kwargs):
                return invoke(*args, **kwargs) | changes

            with patch.object(self, "invoke", wrong), self.assertRaises(ValueError):
                self.publish()
        self.assertNotIn(self.key, self.fixture.ledger.rows)

    def test_another_ledger_generation_or_side_cannot_publish(self):
        f = self.fixture
        env = self.env.copy()
        env["TEA_PUBLISHER_VERSION_ARN"] = arn("publisher").replace("-p-", "-a-")
        with self.assertRaises(ValueError):
            traffic.execute(EVENT, env, self.client, env["TEA_PUBLISHER_VERSION_ARN"])
        state, tag, _ = f.store.read("state")
        f.store.write("state", state, etag=tag)
        with self.assertRaises(ValueError):
            self.publish()
        self.assertFalse(self.called)

    def test_stale_source_or_expired_request_stops_before_probing(self):
        self.parameter["Version"] += 1
        with self.assertRaises(ValueError):
            self.publish()
        self.parameter["Version"] -= 1
        self.fixture.now += 59
        with self.assertRaises(ValueError):
            self.publish()
        self.assertFalse(self.called)

    def test_one_lagging_edge_is_not_a_drain(self):
        self.https.return_value.getresponse.side_effect = [response(), page()]
        with self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(arn("activity"), self.called)
        self.assertNotIn(self.key, self.fixture.ledger.rows)

    def test_unrelated_or_busy_activity_blocks_publication(self):
        for changes in (
            {"observed": 2000},
            {"observed": 2002},
            {"request": "b" * 64},
            {"version": "old"},
            {"database": "c" * 64},
            {"running_jobs": ["purge"]},
            {"active_writers": ["runtime"]},
        ):
            with self.subTest(changes=changes), patch.dict(self.activity, changes):
                with self.assertRaises(ValueError):
                    self.publish()
        self.assertNotIn(self.key, self.fixture.ledger.rows)

    def test_gate_change_while_waiting_for_activity(self):
        def changed(*args, **kwargs):
            result = invoke(*args, **kwargs)
            if args[4] == "activity":
                self.fixture.edge.describe_key_value_store.return_value["ETag"] = "2"
            return result

        invoke = traffic.invoke
        with patch.object(traffic, "invoke", changed), self.assertRaises(ValueError):
            self.publish()
        self.assertNotIn(self.key, self.fixture.ledger.rows)

    def test_uncertain_delivery_does_not_assert_success_or_overwrite(self):
        f = self.fixture

        def lost(**kwargs):
            f.ledger.put(**kwargs)
            raise TimeoutError

        f.s3.put_object.side_effect = lost
        with self.assertRaises(TimeoutError):
            self.publish()
        self.assertIs(f.call("poll", fixture.CHALLENGE), True)
        self.assertEqual(f.s3.put_object.call_args.kwargs["IfNoneMatch"], "*")
