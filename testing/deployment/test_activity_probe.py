"""No database, scheduler, public traffic or provider credentials."""

import unittest
from hashlib import sha256
from unittest.mock import MagicMock, Mock, patch

import test_traffic_publisher as publisher
from provider import activity_probe as activity
from release_store import Coordination

HOST = "ep-synthetic.eu-central-1.aws.neon.tech"
DATABASE = sha256(("tea@" + HOST).encode()).hexdigest()
ROOT = f"arn:aws:ssm:eu-central-1:{publisher.ACCOUNT}:parameter/teawheel/"


class RecoveryInventory(unittest.TestCase):
    def test_api_denial_and_incomplete_pages_block_scheduler_observation(self):
        for status, link in ((302, None), (403, None), (200, "next")):
            with patch.object(activity, "HTTPSConnection") as https:
                reply = (
                    https.return_value.getresponse.return_value.__enter__.return_value
                )
                reply.status = status
                reply.getheader.return_value = link
                with self.assertRaises(ValueError):
                    activity.github("synthetic", "recovery.yml")
                https.assert_called_once_with("api.github.com", timeout=2)
                reply.read.assert_not_called()


class Activity(unittest.TestCase):
    def setUp(self):
        p = self.publisher = publisher.TrafficPublisher()
        self.addCleanup(p.doCleanups)
        with patch.object(publisher.fixture, "DB", DATABASE):
            p.setUp()
        f = p.fixture
        self.slots = Coordination(f.s3, "tea-private", "tea", publisher.ACCOUNT)
        self.slots.initialize()
        self.enterContext(self.slots.hold("release", publisher.EVENT["run"]))
        self.env = p.env | {
            "TEA_NEON_HOST": HOST,
            "TEA_ACTIVITY_DB_USER": "fixture_reader",
            "TEA_ACTIVITY_DB_ARN": ROOT + "observer",
            "TEA_ACTIVITY_DB_VERSION": "3",
            "TEA_ACTIVITY_GITHUB_ARN": ROOT + "actions",
            "TEA_ACTIVITY_GITHUB_VERSION": "3",
        }

        def parameter(Name, WithDecryption):
            self.assertTrue(WithDecryption)
            if Name == p.parameter["ARN"]:
                return {"Parameter": p.parameter}
            self.assertIn(Name, [ROOT + "actions", ROOT + "observer"])
            return {"Parameter": dict(p.parameter, ARN=Name, Value="synthetic")}

        p.ssm.get_parameter.side_effect = parameter
        self.ec2 = Mock()
        self.ec2.describe_instances.return_value = {"Reservations": []}
        self.connect = MagicMock()
        self.conn = self.connect.return_value.__enter__.return_value
        self.conn.info.configure_mock(
            host=HOST,
            port=5432,
            dbname="tea",
            user="fixture_reader",
            server_version=170012,
        )
        self.conn.pgconn.ssl_in_use = True
        self.row = self.conn.execute.return_value.fetchone
        self.row.return_value = (True,) * 5
        self.runs = {"total_count": 0, "workflow_runs": []}
        self.github = self.enterContext(patch.object(activity, "github"))
        self.github.side_effect = lambda token, path: (
            {"id": 11, "path": ".github/workflows/recovery.yml", "state": "active"}
            if path == "recovery.yml"
            else self.runs
        )

    def observe(self, event=publisher.EVENT):
        def client(name):
            return self.ec2 if name == "ec2" else self.publisher.client(name)

        return activity.execute(
            event, self.env, client, publisher.arn("activity"), self.connect
        )

    def test_publisher_and_relay_receive_measured_result(self):
        p = self.publisher
        invoke = p.invoke

        def call(region, **kwargs):
            if kwargs["FunctionName"] == publisher.arn("activity"):
                p.activity = self.observe()
            return invoke(region, **kwargs)

        with patch.object(p, "invoke", call):
            self.assertTrue(p.publish()["published"])
        self.assertIs(p.fixture.call("poll", publisher.EVENT["nonce"]), True)
        self.assertEqual(self.connect.call_args.kwargs["sslmode"], "verify-full")
        self.conn.execute.assert_called_with(activity.ACTIVITY, ("fixture_reader",))
        self.assertEqual(self.ec2.describe_instances.call_count, 2)

    def test_empty_sessions_without_role_fence_or_other_checks_are_insufficient(self):
        for index in range(5):
            answers = [True] * 5
            answers[index] = False
            self.row.return_value = tuple(answers)
            with self.subTest(index=index), self.assertRaises(ValueError):
                self.observe()

    def test_wrong_database_activation_or_untrusted_credentials(self):
        for changes in (
            {"TEA_NEON_HOST": "ep-other.eu-central-1.aws.neon.tech"},
            {"TEA_ACTIVITY_DB_USER": "tea_owner"},
            {"TEA_ACTIVITY_DB_VERSION": "4"},
            {"TEA_ACTIVITY_GITHUB_ARN": ROOT + "observer"},
        ):
            with patch.dict(self.env, changes), self.assertRaises(ValueError):
                self.observe()
        self.connect.assert_not_called()
        self.conn.pgconn.ssl_in_use = False
        with self.assertRaises(ValueError):
            self.observe()
        self.conn.execute.assert_not_called()

    def test_busy_or_truncated_worker_and_recovery_inventory(self):
        for values in (
            {"Reservations": [{}]},
            {"Reservations": [], "NextToken": "more"},
        ):
            self.ec2.describe_instances.return_value = values
            with self.assertRaises(ValueError):
                self.observe()
        self.ec2.describe_instances.return_value = {"Reservations": []}
        self.runs.update(total_count=1, workflow_runs=[{}])
        with self.assertRaises(ValueError):
            self.observe()
        self.connect.assert_not_called()

    def test_slot_change_blocks_even_if_free_again(self):
        def changed():
            _, tag, _ = self.slots.read("backup")
            self.slots.write("backup", self.slots.free("backup"), etag=tag)
            return (True,) * 5

        self.row.side_effect = changed
        with self.assertRaises(ValueError):
            self.observe()

    def test_untrusted_event_and_busy_drill_block_before_observations(self):
        with self.assertRaises(ValueError):
            self.observe(publisher.EVENT | {"active_writers": []})
        _, tag, _ = self.slots.read("drill")
        self.slots.write("drill", self.slots.free("drill") | {"run": "13"}, etag=tag)
        with self.assertRaises(ValueError):
            self.observe()
        self.connect.assert_not_called()
        self.github.assert_not_called()
