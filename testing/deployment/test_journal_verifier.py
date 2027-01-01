from datetime import datetime, timedelta, timezone
from hashlib import sha256
from io import BytesIO
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider import journal_verifier as verifier
from monitor import checksum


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


class Renewal(unittest.TestCase):
    def setUp(self):
        self.now = datetime.now(timezone.utc)
        self.host = "ep-sample.eu-central-1.aws.neon.tech"
        database = verifier.source(self.host)
        self.etag = '"' + "a" * 32 + '"'
        self.env = dict(
            HOST=self.host,
            DATABASE=database,
            JOURNAL="records",
            BACKUP_AT=(self.now - timedelta(minutes=5)).isoformat(),
            DEADLINE=(self.now + timedelta(minutes=10)).isoformat(),
            PREVIOUS_ETAG=self.etag,
            PREVIOUS_VERSION="old",
        )
        self.rows = [
            (
                i,
                "account",
                f"00000000-0000-0000-0000-{i:012}",
                self.now + timedelta(days=30),
            )
            for i in (1, 2)
        ]
        self.objects = {
            f"removals/{i:020}.json": json.dumps(
                [i, kind, ref, expiry.isoformat()]
            ).encode()
            for i, kind, ref, expiry in self.rows
        }
        self.key = f"verified-heads/{database}.json"
        self.old = self.now - timedelta(days=2)
        self.objects[self.key] = json.dumps(
            dict(
                database=database,
                prefix="removals/",
                bucket="records",
                committed=1,
                delivered=1,
                verified_at=self.old.isoformat(),
                sha256=sha256(next(iter(self.objects.values())) + b"\n").hexdigest(),
            )
        ).encode()
        self.s3 = Mock()
        self.s3.head_object.return_value = dict(ETag=self.etag, VersionId="old")
        self.s3.get_object.side_effect = self.read
        self.s3.put_object.side_effect = self.put
        self.cursor = Mock()
        self.cursor.fetchone.side_effect = [(True,), ("on",), ("on",)]
        locks = [(t,) for t in verifier.TABLES]
        self.cursor.fetchall.side_effect = [
            locks,
            [(1, 2, 2)],
            locks,
            locks,
            [(1, 2, 2)],
            locks,
            locks,
        ]
        self.cursor.__iter__ = Mock(side_effect=lambda: iter(self.rows))

    def read(self, Key, **kw):
        body = self.objects[Key]
        written = bool(self.s3.put_object.call_count)
        return dict(
            Body=BytesIO(body),
            ServerSideEncryption="AES256",
            ContentLength=len(body),
            ChecksumSHA256=checksum(body),
            LastModified=self.now if written else self.old,
            VersionId="new" if written else "old",
        )

    def put(self, Key, Body, IfMatch, **kw):
        self.assertEqual((Key, IfMatch), (self.key, self.etag))
        self.objects[Key] = Body
        return dict(VersionId="new")

    def renew(self, publish=True):
        return verifier.bootstrap(
            self.cursor, self.s3, self.env, dict(pid=42, publish=publish), self.now
        )

    def test_extends_verified_prefix_under_lock(self):
        self.assertEqual(self.renew()["watermark"], 2)
        self.s3.put_object.assert_called_once()

    def test_preview_reads_history_without_publishing(self):
        self.assertEqual(self.renew(False), {"ready": True})
        self.s3.put_object.assert_not_called()

    def test_refuse_mutated_prefix_even_with_new_events(self):
        self.objects[self.key] = json.dumps(
            json.loads(self.objects[self.key]) | dict(sha256="b" * 64)
        ).encode()
        with self.assertRaisesRegex(ValueError, "history changed"):
            self.renew()
        self.s3.put_object.assert_not_called()

    def test_mismatched_pin_cannot_initialize(self):
        self.env["PREVIOUS_VERSION"] = "different"
        with self.assertRaises(ValueError):
            self.renew()
        self.s3.put_object.assert_not_called()

    def test_incomplete_binding_cannot_initialize(self):
        del self.env["PREVIOUS_VERSION"]
        with self.assertRaises(ValueError):
            self.renew()
        self.s3.put_object.assert_not_called()

    def test_uncertain_write_is_not_repeated(self):
        self.s3.put_object.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.renew()
        self.s3.put_object.assert_called_once()
