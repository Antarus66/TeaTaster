"""Check the exact journal grants and profile inventory without AWS access."""

from fnmatch import fnmatchcase
from pathlib import Path
import sys
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "deployment"))
from journal_policy import render, verify_profile  # noqa: E402

ACCOUNT = "123456789012"
BASE = f"arn:aws:rolesanywhere:eu-central-1:{ACCOUNT}:"
ANCHOR = BASE + "trust-anchor/00000000-0000-4000-8000-000000000001"
PROFILE = BASE + "profile/00000000-0000-4000-8000-000000000002"
ROLE = f"arn:aws:iam::{ACCOUNT}:role/tea-journal"
CLIENT = "tea-journal-0123456789abcdef"
BUCKET = "example-tea-removals"
SUBJECT = "aws:PrincipalTag/x509Subject/CN"


class JournalPolicy(unittest.TestCase):
    def setUp(self):
        self.plan = render(ACCOUNT, ANCHOR, CLIENT, BUCKET)

    def test_require_the_dedicated_anchor_and_certificate(self):
        (trust,) = self.plan["trust"]["Statement"]
        self.assertEqual(trust["Effect"], "Allow")
        self.assertEqual(trust["Principal"], {"Service": "rolesanywhere.amazonaws.com"})
        self.assertCountEqual(
            trust["Action"],
            ["sts:AssumeRole", "sts:TagSession", "sts:SetSourceIdentity"],
        )
        self.assertEqual(
            trust["Condition"],
            {
                "ArnEquals": {"aws:SourceArn": ANCHOR},
                "StringEquals": {
                    "aws:SourceAccount": ACCOUNT,
                    SUBJECT: CLIENT,
                    "aws:PrincipalTag/x509Issuer/CN": "tea-journal-ca",
                },
            },
        )

    def test_reject_wrong_targets_before_rendering(self):
        for change in (
            dict(account="111111111111"),
            dict(anchor=ANCHOR.replace("eu-central-1", "eu-west-1")),
            dict(anchor=PROFILE),
            dict(anchor=ANCHOR[:-1] + "*"),
            dict(anchor=ANCHOR.replace("trust-anchor/", "alias/trust-anchor/")),
            dict(client="tea-journal-*"),
            dict(client=CLIENT + "/extra"),
            dict(client=CLIENT.upper()),
            dict(bucket=BUCKET + "/*"),
            dict(bucket="arn:aws:s3:::example-tea-removals"),
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                args = dict(
                    account=ACCOUNT, anchor=ANCHOR, client=CLIENT, bucket=BUCKET
                )
                render(**(args | change))

    def test_grant_read_and_conditional_create_only(self):
        read, write, actions, resources, nested, tls, *checks = self.plan[
            "permissions"
        ]["Statement"]
        prefix = f"arn:aws:s3:::{BUCKET}/removals/"
        event = prefix + "?" * 20 + ".json"
        self.assertEqual(
            read, dict(Effect="Allow", Action="s3:GetObject", Resource=event)
        )
        self.assertEqual(
            write,
            dict(
                Effect="Allow",
                Action="s3:PutObject",
                Resource=event,
                Condition={"StringEquals": {"s3:if-none-match": "*"}},
            ),
        )
        allowed = ["s3:GetObject", "s3:PutObject"]
        self.assertEqual(actions, dict(Effect="Deny", NotAction=allowed, Resource="*"))
        self.assertEqual(resources, dict(Effect="Deny", Action="*", NotResource=event))
        self.assertEqual(
            nested, dict(Effect="Deny", Action="*", Resource=prefix + "*/*")
        )
        self.assertEqual(
            tls,
            dict(
                Effect="Deny",
                Action="*",
                Resource="*",
                Condition={"BoolIfExists": {"aws:SecureTransport": "false"}},
            ),
        )
        expected = [
            ("s3:PutObject", "s3:if-none-match", "*"),
            (allowed, "s3:ResourceAccount", ACCOUNT),
            ("*", "aws:RequestedRegion", "eu-central-1"),
            ("*", SUBJECT, CLIENT),
        ]
        for row, (action, key, value) in zip(checks, expected, strict=True):
            self.assertEqual(
                row,
                dict(
                    Effect="Deny",
                    Action=action,
                    Resource="*",
                    Condition={"StringNotEquals": {key: value}},
                ),
            )

    def test_prefix_and_width_boundaries(self):
        rules = self.plan["permissions"]["Statement"]
        event = f"arn:aws:s3:::{BUCKET}/removals/{1:020d}.json"
        self.assertTrue(fnmatchcase(event, rules[0]["Resource"]))
        self.assertFalse(fnmatchcase(event, rules[4]["Resource"]))
        for wrong in (
            event.replace(BUCKET, "example-tea-backups"),
            event.replace("removals/", "verified-heads/"),
            event.replace("removals/", "releases/"),
            event.replace("removals/", "archives/"),
            event.replace("000", "00", 1),
            event + ".bak",
        ):
            self.assertFalse(fnmatchcase(wrong, rules[3]["NotResource"]))
        self.assertTrue(
            fnmatchcase(event.replace("000", "0/0", 1), rules[4]["Resource"])
        )

    def test_profile_requires_one_role_and_explicit_activation(self):
        profile = self.plan["profile"]
        self.assertEqual(
            profile,
            dict(
                name="tea-journal",
                roleArns=[ROLE],
                durationSeconds=900,
                acceptRoleSessionName=False,
                enabled=False,
            ),
        )
        other = dict(profileArn=PROFILE[:-1] + "3", roleArns=[ROLE + "-other"])
        for enabled in (False, True):
            row = dict(profile, profileArn=PROFILE, enabled=enabled)
            verify_profile(
                ACCOUNT, PROFILE, {"profiles": [other, row]}, enabled=enabled
            )
            with self.assertRaises(ValueError):
                verify_profile(
                    ACCOUNT, PROFILE, {"profiles": [row]}, enabled=not enabled
                )

    def test_incomplete_or_amplified_access_fails(self):
        row = dict(self.plan["profile"], profileArn=PROFILE)
        for result in (
            dict(profiles=[]),
            dict(profiles=[row], nextToken="more"),
            dict(profiles=[row], NextToken="more"),
            dict(profiles=[row, dict(row, profileArn=PROFILE[:-1] + "3")]),
            dict(profiles=[dict(row, durationSeconds=3600)]),
            dict(profiles=[dict(row, roleArns=[ROLE, ROLE + "-other"])]),
            dict(profiles=[dict(row, roleArns=[ROLE + "-other"])]),
            dict(profiles=[dict(row, acceptRoleSessionName=True)]),
            dict(profiles=[dict(row, managedPolicyArns=["other"])]),
            dict(profiles=[dict(row, sessionPolicy="other")]),
            dict(profiles=[dict(row, enabled=0)]),
        ):
            with self.subTest(result=result), self.assertRaises(ValueError):
                verify_profile(ACCOUNT, PROFILE, result, enabled=False)
        for arn in (ANCHOR, PROFILE.replace(ACCOUNT, "012345678901"), PROFILE + "*"):
            with self.subTest(arn=arn), self.assertRaises(ValueError):
                verify_profile(
                    ACCOUNT,
                    arn,
                    {"profiles": [dict(row, profileArn=arn)]},
                    enabled=False,
                )
