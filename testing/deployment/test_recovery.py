from datetime import datetime, timedelta, timezone
from io import BytesIO
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from recovery import (
    archive_tables,
    backup,
    checksum,
    put,
    REQUIRED,
    source,
    verified_copy,
)
from monitor import fresh

NOW = datetime(2026, 12, 27, tzinfo=timezone.utc)
DATABASE = source("ep-dummy-candidate.eu-central-1.aws.neon.tech")


class Copies(unittest.TestCase):
    def setUp(self):
        self.items = {}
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
            return dict(VersionId="version", ChecksumSHA256=checksum(kwargs["Body"]))

        def load(Key, **kwargs):
            data = self.items[Key]
            return dict(
                VersionId="version",
                Body=BytesIO(data),
                ChecksumSHA256=checksum(data),
                ContentLength=len(data),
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

    def test_inventory(self):
        listing = "".join(f"123; 0 42 TABLE DATA public {t} role\n" for t in REQUIRED)
        self.assertEqual(archive_tables(listing), sorted(REQUIRED))
        with self.assertRaises(ValueError):
            archive_tables(listing.replace("tea_sharelink ", "unknown "))

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_corruption_and_age(self, inspect):
        s3 = self.s3
        receipt = backup(s3, "bucket", DATABASE, b"example", NOW)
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

    @patch("recovery.inspect", return_value=sorted(REQUIRED))
    def test_monitor_uses_independent_time(self, inspect):
        copy = backup(self.s3, "bucket", DATABASE, b"sample", NOW)

        def record(age):
            self.items["drills/test"] = json.dumps(
                dict(
                    created=(NOW - timedelta(days=age)).isoformat(),
                    seconds=5,
                    run=copy["run"],
                )
            ).encode()

        with self.assertRaises(ValueError):
            fresh(self.s3, "bucket", DATABASE, NOW)
        record(33)
        self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))
        record(1)
        self.assertTrue(fresh(self.s3, "bucket", DATABASE, NOW + timedelta(hours=26)))
        self.assertFalse(
            fresh(self.s3, "bucket", DATABASE, NOW + timedelta(hours=26, seconds=1))
        )
        self.items[copy["key"]] = b"altered"
        self.assertFalse(fresh(self.s3, "bucket", DATABASE, NOW))

    def test_reject_unsafe_storage(self):
        self.s3.get_bucket_versioning.return_value = {}
        with self.assertRaises(ValueError):
            backup(self.s3, "bucket", DATABASE, b"sample", NOW)
        self.s3.put_object.assert_not_called()
