"""Evaluate the exact local OIDC conditions and version-specific invocation scope."""

import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from authority import ISSUER, render

PREFIX = "arn:aws:lambda:eu-central-1:123456789012:function:"
PREPARE = PREFIX + "tea-prepare:3"
ADMIT = PREFIX + "tea-admission:7"


class Authority(unittest.TestCase):
    def test_scoped_invocation(self):
        roles = render(PREPARE, ADMIT)
        for env, target in (("tea-prepare", PREPARE), ("tea-admission", ADMIT)):
            role = roles[env]
            self.assertEqual(
                role["permissions"]["Statement"],
                [
                    {
                        "Effect": "Allow",
                        "Action": "lambda:InvokeFunction",
                        "Resource": target,
                    }
                ],
            )
            (trust,) = role["trust"]["Statement"]
            self.assertEqual(trust["Action"], "sts:AssumeRoleWithWebIdentity")
            self.assertEqual(
                trust["Principal"],
                {"Federated": f"arn:aws:iam::123456789012:oidc-provider/{ISSUER}"},
            )
            self.assertEqual(set(trust["Condition"]), {"StringEquals"})
            conditions = trust["Condition"]["StringEquals"]
            self.assertEqual(len(conditions), 10)

            def matches(claims):
                return all(
                    claims.get(k) in (v if isinstance(v, list) else [v])
                    for k, v in conditions.items()
                )

            workflow = (
                "Prepare release" if env == "tea-prepare" else "Deploy production"
            )
            valid = {
                ISSUER + ":" + k: v
                for k, v in {
                    "sub": "repo:Antarus66/TeaTaster:environment:" + env,
                    "repository": "Antarus66/TeaTaster",
                    "actor_id": "7629380",
                    "repository_owner_id": "7629380",
                    "repository_id": "451509933",
                    "aud": "sts.amazonaws.com",
                    "ref": "refs/heads/main",
                    "environment": env,
                    "workflow": workflow,
                    "job_workflow_ref": "Antarus66/TeaTaster/.github/workflows/protected-release.yml@refs/heads/main",
                }.items()
            }
            self.assertTrue(matches(valid))
            self.assertTrue(
                matches(valid | {ISSUER + ":workflow": "Deploy production"})
            )
            self.assertEqual(
                matches(valid | {ISSUER + ":workflow": "Prepare release"}),
                env == "tea-prepare",
            )
            for key in valid:
                self.assertFalse(matches(valid | {key: "other"}))
                self.assertFalse(matches({k: v for k, v in valid.items() if k != key}))
            self.assertFalse(matches(valid | {ISSUER + ":environment": "tea-backup"}))
            self.assertFalse(matches(valid | {ISSUER + ":ref": "refs/pull/42/merge"}))

    def test_reject_cross_role_unqualified_and_mixed_targets(self):
        for other in (
            PREPARE,
            ADMIT[:-2],
            ADMIT[:-1] + "*",
            ADMIT[:-1] + "$LATEST",
            ADMIT.replace("central", "west"),
            ADMIT.replace("1234", "0000"),
        ):
            with self.assertRaises(ValueError):
                render(PREPARE, other)
