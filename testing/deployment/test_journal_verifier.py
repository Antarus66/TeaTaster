from datetime import datetime, timedelta, timezone
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider import journal_verifier as verifier


class FirstHead(unittest.TestCase):
    def setUp(self):
        self.now = datetime.now(timezone.utc)
        self.event = {"publish": False, "pid": 42}
        host = "ep-sample.eu-central-1.aws.neon.tech"
        self.env = dict(
            HOST=host,
            DATABASE=verifier.source(host),
            JOURNAL="records",
            BACKUP_AT=(self.now - timedelta(minutes=5)).isoformat(),
            DEADLINE=(self.now + timedelta(minutes=10)).isoformat(),
        )
        self.cursor = Mock()
        self.locks = [(t,) for t in verifier.TABLES]
        self.cursor.fetchall.side_effect = [self.locks, [], self.locks]
        self.cursor.fetchone.side_effect = [(True,), ("on",)]
        self.cursor.__iter__ = Mock(return_value=iter(()))
        self.s3 = Mock()

    def run_check(self):
        return verifier.bootstrap(self.cursor, self.s3, self.env, self.event, self.now)

    def test_preview_has_no_writes(self):
        self.assertEqual(self.run_check(), {"ready": True})
        self.assertFalse(self.s3.mock_calls)

    def test_requires_exclusion_before_and_after(self):
        for locks in [[], self.locks[:-1]]:
            self.cursor.fetchall.side_effect = [locks]
            with self.assertRaises(ValueError):
                self.run_check()
        self.cursor.fetchall.side_effect = [self.locks, [], []]
        with self.assertRaises(ValueError):
            self.run_check()
        self.assertFalse(self.s3.mock_calls)

    def test_blocks_missing_identities(self):
        self.cursor.fetchone.side_effect = [(False,)]
        with self.assertRaises(ValueError):
            self.run_check()

    def test_blocks_wrong_binding_expiry_and_injected_inputs(self):
        for key, value in [
            ("DATABASE", "b" * 64),
            ("DEADLINE", self.now.isoformat()),
            ("BACKUP_AT", (self.now - timedelta(days=2)).isoformat()),
        ]:
            with patch.dict(self.env, {key: value}), self.assertRaises(ValueError):
                self.run_check()
        for value in [dict(pid=True), dict(publish=1), dict(bucket="other")]:
            with patch.dict(self.event, value), self.assertRaises(ValueError):
                self.run_check()
        self.assertFalse(self.cursor.mock_calls)

    def test_refuses_nonempty_history(self):
        with (
            patch.object(verifier, "verify_source", return_value=(1, "digest")),
            self.assertRaises(ValueError),
        ):
            self.run_check()
        self.assertFalse(self.s3.mock_calls)

    def test_first_publication_cannot_overwrite(self):
        self.event["publish"] = True
        with patch.object(verifier, "publish") as publish:
            publish.return_value.watermark = 0
            self.assertEqual(self.run_check()["watermark"], 0)
            self.assertEqual(publish.call_args.kwargs, {"previous_etag": None})
