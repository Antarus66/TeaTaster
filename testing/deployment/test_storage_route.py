"""Check that the offline route proposal has no general internet or IAM changes."""

import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from storage_route import template


class StorageRoute(unittest.TestCase):
    def setUp(self):
        self.plan = dict(
            account="123456789012",
            vpc="vpc-" + "0" * 17,
            table="rtb-" + "1" * 17,
            evidence="example-records",
            backups="example-backups",
            roles=["tea-backup-worker"],
        )

    def test_scoped_gateway_only(self):
        doc = template(**self.plan)
        self.assertEqual(list(doc["Resources"]), ["PrivateStorage"])
        item = doc["Resources"]["PrivateStorage"]
        self.assertEqual(item["Type"], "AWS::EC2::VPCEndpoint")
        props = item["Properties"]
        self.assertEqual(props["VpcEndpointType"], "Gateway")
        self.assertEqual(props["ServiceName"], "com.amazonaws.eu-central-1.s3")
        self.assertEqual(props["RouteTableIds"], [self.plan["table"]])
        self.assertEqual(props["VpcId"], self.plan["vpc"])
        for grant in props["PolicyDocument"]["Statement"]:
            self.assertEqual(
                grant["Condition"]["Bool"], {"aws:SecureTransport": "true"}
            )
            self.assertEqual(
                grant["Condition"]["StringEquals"],
                {
                    "aws:ResourceAccount": "123456789012",
                    "aws:PrincipalArn": [
                        "arn:aws:iam::123456789012:role/tea-backup-worker"
                    ],
                },
            )
            self.assertLessEqual(
                set(grant["Action"]),
                {
                    "s3:GetBucketVersioning",
                    "s3:GetBucketPublicAccessBlock",
                    "s3:ListBucket",
                    "s3:GetObject",
                    "s3:GetObjectVersion",
                    "s3:PutObject",
                },
            )
            self.assertLessEqual(
                set(grant["Resource"]),
                {
                    "arn:aws:s3:::example-records",
                    "arn:aws:s3:::example-records/*",
                    "arn:aws:s3:::example-backups",
                    "arn:aws:s3:::example-backups/archives/*",
                    "arn:aws:s3:::example-backups/receipts/*",
                },
            )

    def test_reject_ambiguous_routes_or_authority(self):
        for change in (
            dict(roles=[]),
            dict(roles=["tea-*"]),
            dict(roles=["root"]),
            dict(account="000"),
            dict(vpc="vpc-any"),
            dict(table="*"),
            dict(evidence="*"),
            dict(backups="example-records"),
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                template(**(self.plan | change))
