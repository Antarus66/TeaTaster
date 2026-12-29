"""Verify protected storage readbacks without credentials or network access."""

from datetime import UTC, datetime, timedelta
import sys
import unittest
from unittest.mock import Mock, call

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from retention_evidence import active_copies
from storage import archive_inventory, version_reference

NOW = datetime(2026, 12, 29, tzinfo=UTC)
TARGET = dict(Bucket="tea-test-backups", ExpectedBucketOwner="123456789012")
KEY = "archives/" + "a" * 32 + ".dump"


class Storage(unittest.TestCase):
    def setUp(self):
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
        self.s3.get_bucket_encryption.return_value = {
            "ServerSideEncryptionConfiguration": {
                "Rules": [
                    {"ApplyServerSideEncryptionByDefault": {"SSEAlgorithm": "AES256"}}
                ]
            }
        }
        self.rule = {
            "ID": "PurgeArchives",
            "Filter": {"Prefix": "archives/"},
            "Status": "Enabled",
            "Expiration": {"Days": 27},
            "NoncurrentVersionExpiration": {"NoncurrentDays": 1},
        }
        self.s3.get_bucket_lifecycle_configuration.return_value = {"Rules": [self.rule]}
        self.current = dict(
            Key=KEY, IsLatest=True, VersionId="sample-version-A", LastModified=NOW
        )
        self.historical = self.current | dict(
            IsLatest=False,
            VersionId="sample-version-B",
            LastModified=NOW - timedelta(days=28),
        )
        self.pages = [
            {"Versions": [self.current], "IsTruncated": True},
            {"Versions": [self.historical], "IsTruncated": False},
        ]
        self.s3.get_paginator.return_value.paginate.return_value = self.pages
        self.receipts = [
            dict(
                id=version_reference(TARGET["Bucket"], item["Key"], item["VersionId"]),
                kind=kind,
                created=item["LastModified"].isoformat(),
                disposal=None,
            )
            for kind, item in (
                ("current", self.current),
                ("noncurrent", self.historical),
            )
        ]

    def read(self):
        return archive_inventory(
            self.s3,
            TARGET["Bucket"],
            TARGET["ExpectedBucketOwner"],
            NOW,
            active_copies(self.receipts, NOW),
        )

    def test_owner_bound_read_only_and_opaque_versions(self):
        rows = self.read()
        self.assertEqual(len(rows), 2)
        self.assertEqual(
            set(rows.values()),
            {("current", NOW), ("noncurrent", self.historical["LastModified"])},
        )
        for key in rows:
            self.assertRegex(key, "^ref-[a-f0-9]{64}$")
        self.assertCountEqual(
            self.s3.mock_calls,
            [
                call.get_bucket_versioning(**TARGET),
                call.get_public_access_block(**TARGET),
                call.get_bucket_encryption(**TARGET),
                call.get_bucket_lifecycle_configuration(**TARGET),
                call.get_paginator("list_object_versions"),
                call.get_paginator().paginate(**TARGET, Prefix="archives/"),
            ],
        )
        self.rule["Prefix"] = self.rule.pop("Filter")["Prefix"]
        self.assertEqual(self.read(), rows)

    def test_reupload_cannot_restart_the_original_clock(self):
        created = NOW - timedelta(days=30) + timedelta(seconds=1)
        self.receipts[1]["created"] = created.isoformat()
        self.assertEqual(self.read()[self.receipts[1]["id"]], ("noncurrent", created))
        self.receipts[1]["created"] = (created - timedelta(seconds=1)).isoformat()
        with self.assertRaises(ValueError):
            self.read()

    def test_inventory_must_match_surviving_versions(self):
        self.pages[1]["Versions"] = []
        with self.assertRaises(ValueError):
            self.read()
        self.receipts[1]["disposal"] = dict(
            time=NOW.isoformat(), receipt="ref-disposed"
        )
        self.assertEqual(len(self.read()), 1)
        self.pages[1]["Versions"] = [self.historical]
        with self.assertRaises(ValueError):
            self.read()

    def test_expiry_cannot_be_disabled_delayed_or_filtered(self):
        for change in (
            {"Status": "Disabled"},
            {"Filter": {"Prefix": "receipts/"}},
            {"Filter": {"And": {"Prefix": "archives/", "ObjectSizeGreaterThan": 1}}},
            {"Expiration": {"Days": 30}},
            {"NoncurrentVersionExpiration": {}},
            {"NoncurrentVersionExpiration": {"NoncurrentDays": 2}},
            {
                "NoncurrentVersionExpiration": {
                    "NoncurrentDays": 1,
                    "NewerNoncurrentVersions": 1,
                }
            },
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.s3.get_bucket_lifecycle_configuration.return_value = {
                    "Rules": [self.rule | change]
                }
                self.read()

    def test_protection_or_readback_failure_blocks_inventory(self):
        for method, result in (
            ("get_bucket_versioning", {"Status": "Suspended"}),
            (
                "get_public_access_block",
                {"PublicAccessBlockConfiguration": {"BlockPublicPolicy": False}},
            ),
            ("get_bucket_encryption", {}),
            ("get_bucket_lifecycle_configuration", {"Rules": []}),
        ):
            client = getattr(self.s3, method)
            before = client.return_value
            client.return_value = result
            with self.subTest(method=method), self.assertRaises(ValueError):
                self.read()
            client.return_value = before
        self.pages[1]["Versions"] = []
        self.pages[1]["IsTruncated"] = True
        with self.assertRaises(ValueError):
            self.read()
        self.s3.get_paginator.return_value.paginate.side_effect = PermissionError(
            "private diagnostic"
        )
        with self.assertRaisesRegex(ValueError, "^Unverified backup storage$"):
            self.read()

    def test_delete_marker_cannot_hide_overdue_history(self):
        self.historical["Key"] = "archives/" + "b" * 32 + ".dump"
        self.receipts[1]["id"] = version_reference(
            TARGET["Bucket"], self.historical["Key"], self.historical["VersionId"]
        )
        self.pages[1]["DeleteMarkers"] = [
            dict(Key=self.historical["Key"], IsLatest=True, VersionId="marker")
        ]
        self.assertEqual(len(self.read()), 2)
        for copy in (self.current, self.historical):
            original = copy.copy()
            for change in (
                {"LastModified": NOW - timedelta(days=30)},
                {"LastModified": NOW + timedelta(seconds=1)},
                {"IsLatest": 1},
                {"VersionId": "null"},
            ):
                with self.subTest(change=change), self.assertRaises(ValueError):
                    copy.update(change)
                    self.read()
                copy.update(original)

    def test_empty_duplicate_or_partial_listing_is_not_evidence(self):
        for pages in (
            [],
            [{"IsTruncated": False}],
            [{"Versions": [self.historical], "IsTruncated": False}],
            [{"Versions": [self.current, self.current], "IsTruncated": False}],
            [{"Versions": [self.current]}],
            [
                {
                    "Versions": [self.current],
                    "IsTruncated": False,
                    "CommonPrefixes": [{"Prefix": "hidden/"}],
                }
            ],
        ):
            with self.subTest(pages=pages), self.assertRaises(ValueError):
                self.s3.get_paginator.return_value.paginate.return_value = pages
                self.read()
