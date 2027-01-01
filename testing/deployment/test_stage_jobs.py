"""Creation-only Lambda inventory on synthetic clients."""

from base64 import b64encode
from hashlib import sha256
import sys
import unittest
from unittest.mock import Mock

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider.stage_jobs import stage, targets

ACCOUNT = "123456789012"
AWS = "arn:aws:lambda:eu-central-1:" + ACCOUNT + ":"
SDK = AWS + "layer:tea-release-sdk:1"
CODE = b"reviewed zip"
HASH = sha256(CODE).hexdigest()


class Install(unittest.TestCase):
    def setUp(self):
        self.services = {name: Mock() for name in ("iam", "sts", "lambda")}
        self.services["sts"].get_caller_identity.return_value = {"Account": ACCOUNT}
        iam = self.services["iam"]
        iam.get_role.side_effect = lambda RoleName: {
            "Role": {"Arn": f"arn:aws:iam::{ACCOUNT}:role/{RoleName}"}
        }
        iam.list_role_policies.return_value = {"PolicyNames": ["scoped"]}
        iam.list_attached_role_policies.return_value = {"AttachedPolicies": []}
        self.rules = {}
        for controller, operation, name, role, path in targets():
            self.rules.setdefault(role, []).append(
                dict(
                    Effect="Allow",
                    Action="ssm:GetParameter",
                    Resource=f"arn:aws:ssm:eu-central-1:{ACCOUNT}:parameter/teawheel/jobs/{path}",
                    Condition={
                        "ArnEquals": {
                            "lambda:SourceFunctionArn": AWS + "function:" + name
                        }
                    },
                )
            )
        iam.get_role_policy.side_effect = lambda RoleName, PolicyName: {
            "PolicyDocument": {"Statement": self.rules[RoleName]}
        }
        self.lam = self.services["lambda"]
        self.lam.get_layer_version_by_arn.return_value = dict(LayerVersionArn=SDK)
        self.rows = {
            name: dict(FunctionName=name, Layers=[dict(Arn=SDK)])
            for name in ("tea-prepare", "tea-admission")
        }
        self.lam.get_paginator.return_value.paginate.side_effect = lambda: [
            dict(Functions=list(self.rows.values()))
        ]
        self.lam.get_function_configuration.side_effect = (
            lambda FunctionName: self.rows[FunctionName]
        )
        self.lam.list_versions_by_function.return_value = dict(
            Versions=[dict(Version="$LATEST")]
        )
        self.lam.create_function.side_effect = self.create

    def create(self, Code, Layers, Publish, **opts):
        self.assertIs(Publish, False)
        self.assertEqual(Layers, [SDK])
        self.assertEqual(Code["ZipFile"], CODE)
        self.assertNotIn("Environment", opts)
        name = opts["FunctionName"]
        self.assertNotIn(name, self.rows)
        self.rows[name] = dict(
            opts,
            Layers=[dict(Arn=SDK)],
            State="Active",
            LastUpdateStatus="Successful",
            Version="$LATEST",
            CodeSha256=b64encode(bytes.fromhex(HASH)).decode(),
        )
        return self.rows[name]

    def run_stage(self, apply=True, digest=HASH):
        stage(self.services.__getitem__, ACCOUNT, SDK, CODE, digest, apply=apply)

    def test_exact_initial_set_and_no_changes_on_retry(self):
        self.run_stage(False)
        self.lam.create_function.assert_not_called()
        self.run_stage()
        self.run_stage()
        self.assertEqual(self.lam.create_function.call_count, 29)
        self.assertEqual(len([k for k in self.rows if k.startswith("tea-job-p-")]), 16)
        self.lam.invoke.assert_not_called()
        self.lam.publish_version.assert_not_called()

    def test_scope_and_integrity_before_any_write(self):
        with self.assertRaises(ValueError):
            self.run_stage(digest="0" * 64)
        self.rules["tea-jobs-maintenance"].pop()
        with self.assertRaises(ValueError):
            self.run_stage()
        self.lam.create_function.assert_not_called()

    def test_drift_blocks_resuming_partial_install(self):
        self.run_stage()
        del self.rows["tea-job-p-alert"]
        self.rows["tea-job-a-smoke"]["Role"] = "wrong"
        self.lam.create_function.reset_mock()
        with self.assertRaises(ValueError):
            self.run_stage()
        self.lam.create_function.assert_not_called()

    def test_ambiguous_submission_stops_immediately(self):
        self.lam.create_function.side_effect = TimeoutError
        with self.assertRaises(TimeoutError):
            self.run_stage()
        self.lam.create_function.assert_called_once()
