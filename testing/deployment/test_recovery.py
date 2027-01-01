from datetime import datetime, timedelta, timezone
from io import BytesIO
import hashlib
import json
import subprocess
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from recovery import (
    archive_tables,
    drill,
    isolated_postgres,
    restore,
    worker,
    backup,
    checksum,
    put,
    REQUIRED,
    source,
    verified_copy,
)
from monitor import fresh, latest, receipts, verified_drill
from journal import Head
from snapshot import Capture, capture


def sample(data):
    return Capture(data, "a" * 64, ["0016_terms_receipt"])


IMAGE = "sha256:" + "a" * 64
NOW = datetime(2026, 12, 27, tzinfo=timezone.utc)
DATABASE = source("ep-dummy-candidate.eu-central-1.aws.neon.tech")


class Copies(unittest.TestCase):
    def setUp(self):
        self.items = {}
        self.modified = NOW
        self.s3 = Mock()
        self.s3.get_bucket_versioning.return_value = {"Status": "Enabled"}
        self.s3.get_public_access_block.return_value = {
            "PublicAccessBlockConfiguration": dict.fromkeys(
                [
                    "BlockPublicAcls",
                    "IgnorePublicAcls",
                    "BlockPublicPolicy",
                    "RestrictPublicBuckets",
                ],
                True,
            )
        }

        def write(**kwargs):
            key = kwargs["Key"]
            if (
                key in self.items
                or kwargs["IfNoneMatch"] != "*"
                or kwargs["ServerSideEncryption"] != "AES256"
            ):
                raise ValueError
            self.items[key] = kwargs["Body"]
            return dict(
                VersionId="version",
                ChecksumSHA256=checksum(kwargs["Body"]),
                ServerSideEncryption="AES256",
            )

        def load(Key, **kwargs):
            data = self.items[Key]
            return dict(
                VersionId="version",
                Body=BytesIO(data),
                ChecksumSHA256=checksum(data),
                ContentLength=len(data),
                ServerSideEncryption="AES256",
                LastModified=self.modified,
            )

        self.s3.put_object.side_effect = write
        self.s3.get_object.side_effect = self.s3.head_object.side_effect = load
        self.s3.list_objects_v2.side_effect = lambda Prefix, **k: {
            "Contents": [
                dict(Key=key, LastModified=NOW)
                for key in self.items
                if key.startswith(Prefix)
            ]
        }

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_require_protection_on_write_and_readback(self, inspect):
        s3 = self.s3
        write = s3.put_object.side_effect
        load = s3.get_object.side_effect
        s3.put_object.side_effect = lambda **kw: {
            k: v for k, v in write(**kw).items() if k != "ServerSideEncryption"
        }
        with self.assertRaises(ValueError):
            backup(s3, "bucket", DATABASE, sample(b"example"), NOW)
        self.assertFalse(any(k.startswith("receipts/") for k in self.items))
        s3.put_object.side_effect = write
        receipt = backup(s3, "bucket", DATABASE, sample(b"example"), NOW)
        for field in ("ServerSideEncryption", "ChecksumSHA256"):
            s3.get_object.side_effect = lambda **kw: {
                k: v for k, v in load(**kw).items() if k != field
            }
            with self.assertRaises(ValueError):
                verified_copy(s3, "bucket", DATABASE, receipt, NOW)
            with self.assertRaises(ValueError):
                latest(s3, "bucket", "receipts")

    def test_inventory(self):
        listing = "".join(f"123; 0 42 TABLE DATA public {t} role\n" for t in REQUIRED)
        self.assertEqual(archive_tables(listing), sorted(REQUIRED))
        with self.assertRaises(ValueError):
            archive_tables(listing.replace("tea_sharelink ", "unknown "))

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_corruption_and_age(self, inspect):
        s3 = self.s3
        receipt = backup(s3, "bucket", DATABASE, sample(b"example"), NOW)
        self.assertEqual(
            verified_copy(s3, "bucket", DATABASE, receipt, NOW), b"example"
        )
        for db, age in ((DATABASE, 30), ("other", 0), (DATABASE, -1)):
            with self.assertRaises(ValueError):
                verified_copy(s3, "bucket", db, receipt, NOW + timedelta(days=age))
        with self.assertRaises(ValueError):
            put(s3, "bucket", receipt["key"], b"replacement")
        self.items[receipt["key"]] = b"ex"
        with self.assertRaises(ValueError):
            verified_copy(s3, "bucket", DATABASE, receipt, NOW)
        s3.delete_object.assert_not_called()

    def record_drill(self, copy, age):
        self.items["drills/test"] = json.dumps(
            dict(
                created=(NOW - timedelta(days=age)).isoformat(),
                database=DATABASE,
                seconds=5,
                image=IMAGE,
                snapshot_verified=True,
                runtime_verified=True,
                replays=2,
                sessions=0,
                verified_at=(NOW - timedelta(days=age)).isoformat(),
                head_version="version",
                watermark=0,
                journal_sha256=hashlib.sha256(b"").hexdigest(),
                run=copy["run"],
            )
        ).encode()

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_release_reader_needs_a_later_monitor_sample_without_archive_access(self, inspect):
        copy = backup(self.s3, "bucket", DATABASE, sample(b"copy"), NOW)
        self.record_drill(copy, 1)
        self.s3.head_object.reset_mock()
        with self.assertRaises(ValueError):
            receipts(self.s3, "bucket", DATABASE, NOW, before=NOW)
        later = NOW + timedelta(minutes=2)
        proof = receipts(self.s3, "bucket", DATABASE, later, before=later)
        self.assertEqual(proof["run"], copy["run"])
        self.s3.head_object.assert_not_called()

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_monitor_uses_independent_time(self, inspect):
        copy = backup(self.s3, "bucket", DATABASE, sample(b"sample"), NOW)

        with self.assertRaises(ValueError):
            fresh(self.s3, "bucket", DATABASE, NOW)
        self.record_drill(copy, 33)
        self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))
        self.record_drill(copy, 1)
        head = self.s3.head_object.side_effect
        self.s3.head_object.side_effect = lambda **kw: {
            k: v for k, v in head(**kw).items() if k != "ServerSideEncryption"
        }
        self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))
        self.s3.head_object.side_effect = head
        self.assertTrue(
            fresh(self.s3, "bucket", DATABASE, NOW + timedelta(hours=26, seconds=-1))
        )
        self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW + timedelta(hours=26)))
        self.assertFalse(
            fresh(self.s3, "bucket", DATABASE, NOW + timedelta(hours=26, seconds=1))
        )
        self.items[copy["key"]] = b"altered"
        self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_monitor_rejects_stale_archive_and_malformed_inventory(self, inspect):
        copy = backup(self.s3, "bucket", DATABASE, sample(b"copy"), NOW)
        self.record_drill(copy, 1)
        for hours in (-48, -26, 1):
            self.modified = NOW + timedelta(hours=hours)
            self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))
        self.modified = NOW
        for changes in (
            dict(migrations=[None]),
            dict(migrations=["0016_terms", "0016_terms"]),
            dict(migrations=["0016_terms", "0001_initial"]),
            dict(tables="tea_termsreceipt"),
            dict(tables=["tea_termsreceipt"]),
            dict(postgres=17.0),
            dict(version=1),
            dict(bytes=4.0),
        ):
            with self.subTest(changes=changes):
                self.items[f"receipts/{copy['run']}.json"] = json.dumps(
                    copy | changes
                ).encode()
                self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))

    def test_reject_unsafe_storage(self):
        self.s3.get_bucket_versioning.return_value = {}
        with self.assertRaises(ValueError):
            backup(self.s3, "bucket", DATABASE, sample(b"sample"), NOW)
        self.s3.put_object.assert_not_called()

    @patch("recovery.remove_container")
    @patch("recovery.checked")
    def test_refuse_nonempty_target_and_clean_socket(self, command, remove):
        command.side_effect = [
            b"",
            b"",
            b"postgres",
            b"accepting connections\n",
            b"1",
            b"",
        ]
        with self.assertRaisesRegex(ValueError, "non-empty"):
            with isolated_postgres():
                self.fail("Unexpected restore")
        remove.assert_called_once()
        self.assertEqual(command.call_args.args[0][:3], ["docker", "volume", "rm"])
        self.assertIn("--network=none", command.call_args_list[1].args[0])

    @patch("recovery.remove_container")
    @patch("recovery.checked")
    def test_failed_worker_closes_without_leaking_journal(self, command, remove):
        command.side_effect = subprocess.TimeoutExpired("docker", 1)
        with self.assertRaises(subprocess.TimeoutExpired):
            worker(IMAGE, "socket", "program", data=b"private")
        args, data = command.call_args.args
        self.assertEqual(data, b"private")
        self.assertNotIn("private", " ".join(args))
        self.assertIn("--network=none", args)
        self.assertIn("--read-only", args)
        self.assertIn("--log-driver=none", args)
        self.assertNotIn("-e", args)
        remove.assert_called_once()

    def fixture(self, events, archive=None):
        self.modified = datetime.now(timezone.utc) - timedelta(minutes=1)
        if archive is None:
            with patch("recovery.inspect", return_value=sorted(REQUIRED)):
                backup(self.s3, "backup", DATABASE, sample(b"example"), self.modified)
        else:
            backup(self.s3, "backup", DATABASE, archive, self.modified)
        self.head_key = "verified-heads/" + DATABASE + ".json"
        self.event_key = "removals/00000000000000000001.json"
        for index, event in enumerate(events, 1):
            self.items[f"removals/{index:020d}.json"] = event
        self.manifest = dict(
            database=DATABASE,
            bucket="journal",
            prefix="removals/",
            committed=len(events),
            delivered=len(events),
            verified_at=self.modified.isoformat(),
            sha256=hashlib.sha256(b"".join(row + b"\n" for row in events)).hexdigest(),
        )
        self.items[self.head_key] = json.dumps(self.manifest).encode()

    def run_drill(self):
        with patch("recovery.inspect", return_value=sorted(REQUIRED)):
            return drill(
                self.s3,
                "backup",
                DATABASE,
                "journal",
                IMAGE,
                datetime.now(timezone.utc) - timedelta(seconds=1),
            )

    def rejected(self):
        with self.assertRaises((ValueError, KeyError)):
            self.run_drill()
        self.assertFalse(any(key.startswith("drills/") for key in self.items))

    @patch("recovery.restore")
    def test_require_independent_fresh_complete_head(self, restore):
        self.fixture([])
        del self.items[self.head_key]
        self.rejected()
        for change in (
            {"database": "0" * 64},
            {"prefix": "other/"},
            {"bucket": "backup"},
            {"committed": True},
            {"delivered": 1},
            {"sha256": "0" * 64},
            {"verified_at": (self.modified + timedelta(hours=1)).isoformat()},
            {"verified_at": (self.modified - timedelta(hours=2)).isoformat()},
        ):
            self.items[self.head_key] = json.dumps(self.manifest | change).encode()
            self.rejected()
        restore.assert_not_called()
        self.assertTrue(
            all(
                call.kwargs["Prefix"] == "receipts/"
                for call in self.s3.list_objects_v2.call_args_list
            )
        )

    @patch("recovery.restore")
    def test_missing_altered_and_out_of_order_records(self, restore):
        event = json.dumps(
            [
                1,
                "account",
                "53fb46eb-c9a6-427d-9e40-e3885a036767",
                "2027-01-30T00:00:00+00:00",
            ]
        ).encode()
        self.fixture([event])
        del self.items[self.event_key]
        self.rejected()
        for value in (
            event.replace(b"account", b"grant"),
            event.replace(b"[1", b"[2"),
            b"[]",
        ):
            self.items[self.event_key] = value
            self.rejected()
        restore.assert_not_called()
        self.items[self.event_key] = event
        receipt = self.run_drill()
        self.assertEqual(receipt["watermark"], 1)
        self.assertEqual(receipt["replays"], 2)
        self.assertEqual(restore.call_args.args[3], event + b"\n")
        self.assertTrue(verified_drill(receipt, DATABASE, datetime.now(timezone.utc)))
        for change in (
            {"sessions": 1},
            {"replays": 1},
            {"watermark": True},
            {"head_version": "null"},
            {"database": "foreign"},
        ):
            self.assertFalse(
                verified_drill(receipt | change, DATABASE, datetime.now(timezone.utc))
            )

    @patch("recovery.restore")
    def test_replay_failure_and_head_race_do_not_advance_receipt(self, restore):
        self.fixture([])
        restore.side_effect = ValueError("Replay or cleanup failed")
        self.rejected()

        def move(*args):
            self.items[self.head_key] = json.dumps(
                self.manifest | {"committed": 1, "delivered": 1}
            ).encode()

        restore.side_effect = move
        self.rejected()
        self.assertFalse(
            verified_drill(
                {"created": self.modified.isoformat(), "seconds": 2, "run": "a" * 32},
                DATABASE,
                datetime.now(timezone.utc),
            )
        )


# Synthetic records only. Send the canonical event stream to an isolated
# worker and never write database files, credentials or events to the host.
SYNTHETIC = """
import os
import secrets
os.environ.clear()
os.environ.update(DJANGO_SETTINGS_MODULE="config.settings",DB_HOST="/var/run/postgresql",
                  ALLOWED_HOSTS="testserver",POSTGRES_DB="postgres",POSTGRES_USER="drill",DJANGO_SECRET_KEY=secrets.token_urlsafe())
import django
django.setup()
from django.core.management import call_command
from django.contrib.sessions.models import Session
from django.utils.timezone import now
from tea.tests.fixtures import accepted_member, payload
from tea.features.accounts.models import Identity
from tea.features.tastings.models import Tasting
from tea.features.sharing.models import ShareLink
from tea.features.retention.services import tasting_reference
from rest_framework.test import APIClient
from datetime import timedelta
import json
from uuid import uuid4

call_command("migrate",interactive=False,verbosity=0)
erased=Identity.objects.create(user=accepted_member("erased"))
kept=Identity.objects.create(user=accepted_member("kept"))
Session.objects.create(session_key="restored",session_data="",expire_date=now()+timedelta(days=2))
for person in [erased,kept,kept,kept]:
    client=APIClient()
    client.force_authenticate(person.user)
    saved=client.post("/api/v2/tastings/",payload(),format="json")
    if saved.status_code != 201:
        raise ValueError
old, trash, private, unrelated = Tasting.objects.order_by("pk")
trash.deleted_at=now()
trash.entry_version=uuid4()
trash.save()
for row in [old,private,unrelated]:
    ShareLink.objects.create(tasting=row)
for i,(kind, reference) in enumerate([
    ("account",erased.pk),("tasting",tasting_reference(trash)),("grant",tasting_reference(private))
],1):
    print(json.dumps([i,kind,str(reference),(now()+timedelta(days=30)).isoformat()]))
"""


def offline(image):
    with isolated_postgres() as (run, sql, socket):
        events = worker(image, socket, SYNTHETIC)
        data = capture([*sql, "-q"], [*run, "pg_dump", "postgres"])
    if len(events.splitlines()) != 3:
        raise ValueError("Missing synthetic records")
    fixture = Copies()
    fixture.setUp()
    fixture.fixture(events.splitlines(), archive=data)
    stale = Head("synthetic", 2, hashlib.sha256(events).hexdigest(), NOW.isoformat())
    with fixture.assertRaises(subprocess.CalledProcessError):
        restore(data.archive, image, stale, events, vars(data))
    with fixture.assertRaisesRegex(ValueError, "snapshot differs"):
        restore(data.archive, image, stale, events, vars(data) | {"counts": "0" * 64})
    result = drill(
        fixture.s3, "backup", DATABASE, "journal", image, datetime.now(timezone.utc)
    )
    fixture.assertEqual(result["watermark"], 3)
    fixture.assertTrue(
        fresh(fixture.s3, "backup", DATABASE, datetime.now(timezone.utc))
    )
    print("Synthetic PostgreSQL restore and two isolated removal passes verified")


if __name__ == "__main__":
    if len(sys.argv) == 3 and sys.argv[1] == "--offline":
        offline(sys.argv[2])
    else:
        unittest.main()
