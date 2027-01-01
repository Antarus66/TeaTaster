"""Read-only AWS inventory against the same synthetic targets as the installer."""

from copy import deepcopy
from io import BytesIO
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import Mock
from zipfile import ZipFile

import test_numbered
import test_stage_jobs
from provider import binding_inventory as reader


class BindingInventory(unittest.TestCase):
    def setUp(self):
        install = test_numbered.Installation()
        self.addCleanup(install.doCleanups)
        install.setUp()
        self.install = install
        self.settings = install.settings
        self.account = self.settings["account"]
        self.manifest = dict(
            tracked_and_untracked_clean=True,
            revision=self.settings["revision"],
            controller_sha256=self.settings["packages"]["controller"],
            packages={
                "layer": {"sha256": "c" * 64},
                "job": {"sha256": self.settings["packages"]["job"]},
            },
            workflow_pins=self.settings["workflows"],
            private="never-emit",
        )
        self.sdk = "d" * 64
        self.layer = install.prefix.replace("function:", "layer:") + "tea-provider:2"
        for side in reader.SIDES:
            row = install.state[side]["$LATEST"]
            row["Layers"].append({"Arn": self.layer})
            self.settings["runtime"][side] = reader.numbered.runtime(row)
        self.review = dict(settings=self.settings, pins=install.reader.refresh())

        stage = test_stage_jobs.Install()
        stage.setUp()
        self.assertEqual(self.account, test_stage_jobs.ACCOUNT)
        self.clients = stage.services
        self.ssm = self.clients["ssm"] = Mock(spec=["get_paginator"])
        self.parameters = {
            "jobs": {"/teawheel/jobs/" + path: 2 for *_, path in reader.JOBS},
            "reviews": {"/teawheel/reviews/tea": 2},
            "profiles": {"/teawheel/profiles/" + side: 1 for side in reader.SIDES},
        }
        self.ssm.get_paginator.return_value.paginate.side_effect = self.pages
        self.iam = self.clients["iam"]
        self.iam.get_role.side_effect = self.role
        self.iam.simulate_principal_policy.side_effect = self.simulate
        self.lam = self.clients["lambda"] = Mock(
            spec=[
                "get_function_configuration",
                "list_versions_by_function",
                "get_layer_version_by_arn",
            ]
        )
        self.lam.get_function_configuration.side_effect = install.get
        self.lam.list_versions_by_function.side_effect = install.versions
        self.lam.get_layer_version_by_arn.side_effect = lambda Arn: dict(
            LayerVersionArn=Arn,
            Content=dict(
                CodeSha256=reader.checksum("c" * 64 if Arn == self.layer else self.sdk),
                Location="never-emit",
            ),
        )
        self.extra = set()
        self.deny = False

    def pages(self, ParameterFilters):
        group = ParameterFilters[0]["Values"][0].split("/")[2]
        return [
            {"Parameters": [dict(Name=k, Type="SecureString", Version=v)]}
            for k, v in self.parameters[group].items()
        ]

    def role(self, RoleName):
        row = dict(Arn=f"arn:aws:iam::{self.account}:role/{RoleName}")
        if RoleName in reader.SIDES:
            target = self.install.prefix + RoleName + ":1"
            row["AssumeRolePolicyDocument"] = reader.release_role(RoleName, target)[
                "trust"
            ]
        return {"Role": row}

    def simulate(self, PolicySourceArn, ResourceArns, ActionNames, **options):
        role = PolicySourceArn.split("/")[-1]
        if role in reader.SIDES:
            allowed = {role}
            self.assertFalse(options)
        else:
            side = role.removesuffix("-execution")
            allowed = {name for owner, _, name, *_ in reader.JOBS if side == owner}
            self.assertEqual(
                options["ContextEntries"][0]["ContextKeyValues"],
                [self.install.prefix + side],
            )
        grants = {self.install.prefix + name + ":1" for name in allowed} | self.extra
        self.assertEqual(len(ResourceArns), 93)
        return {
            "EvaluationResults": [
                dict(
                    EvalResourceName=arn,
                    EvalActionName=ActionNames[0],
                    EvalDecision="allowed"
                    if arn in grants and not self.deny
                    else "implicitDeny",
                )
                for arn in ResourceArns
            ]
        }

    def inventory(self, **args):
        return reader.inventory(
            self.clients.__getitem__,
            self.account,
            self.settings["service"],
            self.manifest,
            1,
            **args,
        )

    def test_entire_reviewed_plan(self):
        self.install.install()
        actual = self.inventory(review=self.review, sdk_sha256=self.sdk)
        self.assertEqual(
            actual,
            dict(
                release_authorized=False,
                targets=31,
                configurations_read=31,
                numbered_present=31,
                gaps={},
            ),
        )
        self.assertEqual(self.iam.simulate_principal_policy.call_count, 4)
        self.ssm.get_paginator.assert_called_with("describe_parameters")

    def test_staged_only(self):
        self.deny = True
        for entries in self.parameters.values():
            entries.clear()
        actual = self.inventory()
        self.assertEqual(actual["numbered_present"], 0)
        gaps = actual["gaps"]
        self.assertEqual(
            set(gaps),
            {
                "numbered_plan_unreviewed",
                "digest_unreviewed",
                "configuration",
                "ssm_missing",
                "invoke_missing",
                "version_missing",
            },
        )
        self.assertEqual(len(gaps["configuration"]), 31)
        self.assertEqual(len(gaps["ssm_missing"]), 32)
        self.assertEqual(len(gaps["invoke_missing"]), 4)

    def test_drift_and_no_leaks(self):
        self.install.install()
        state = self.install.state
        state["tea-admission"]["1"]["Environment"] = {
            "Variables": {"password": "never-emit"}
        }
        state["tea-prepare"]["$LATEST"]["CodeSha256"] = "never-emit"
        state[self.install.job]["$LATEST"]["Layers"] = []
        self.extra.add(self.install.prefix + "tea-admission")
        self.parameters["jobs"]["/teawheel/jobs/a/smoke"] = 3
        actual = self.inventory(review=self.review, sdk_sha256=self.sdk)
        self.assertNotIn("never-emit", json.dumps(actual))
        gaps = actual["gaps"]
        self.assertEqual(gaps["published_drift"], ["tea-admission"])
        self.assertEqual(gaps["CodeSha256"], ["tea-prepare"])
        self.assertEqual(gaps["layers"], [self.install.job])
        self.assertEqual(gaps["runtime_drift"], [self.install.job])
        self.assertEqual(gaps["ssm_version"], [self.install.job])
        self.assertEqual(len(gaps["invoke_excess"]), 4)

    def test_incorrect_sdk_and_workflow_trust(self):
        def altered(RoleName):
            result = self.role(RoleName)
            if RoleName == "tea-prepare":
                result["Role"]["AssumeRolePolicyDocument"] = {"Statement": []}
            return result

        self.iam.get_role.side_effect = altered
        gaps = self.inventory(sdk_sha256="e" * 64)["gaps"]
        self.assertEqual(len(gaps["layers"]), 31)
        self.assertEqual(gaps["workflow_trust"], ["tea-prepare"])
        self.assertNotIn("digest_unreviewed", gaps)

    def test_failures_are_distinct_from_absent(self):
        for method in (
            self.ssm.get_paginator,
            self.lam.get_function_configuration,
            self.iam.simulate_principal_policy,
        ):
            method.side_effect = TimeoutError("never-emit")
        gaps = self.inventory()["gaps"]
        self.assertNotIn("never-emit", json.dumps(gaps))
        self.assertNotIn("ssm_missing", gaps)
        self.assertEqual(len(gaps["lambda_read_failed"]), 31)
        self.assertEqual(len(gaps["simulation_unverified"]), 4)
        self.assertIn("ssm_read_failed", gaps)

    def test_reject_wrong_account_or_unrelated_plan_before_reading_any_function(self):
        draft = deepcopy(self.review)
        draft["settings"]["revision"] = "0" * 40
        with self.assertRaises(ValueError):
            self.inventory(review=draft)
        self.clients["sts"].get_caller_identity.return_value = {"Account": "0" * 12}
        with self.assertRaises(ValueError):
            self.inventory()
        self.lam.get_function_configuration.assert_not_called()

    def test_zip_reader_works_without_checkout(self):
        data = reader.bundle(self.manifest)
        self.assertEqual(data, reader.bundle(self.manifest))
        with ZipFile(BytesIO(data)) as package:
            self.assertNotIn(b"never-emit", package.read("manifest.json"))
        with TemporaryDirectory() as folder:
            path = Path(folder, "inventory.pyz")
            path.write_bytes(data)
            subprocess.run(
                [sys.executable, "-IBS", str(path), "--help"],
                cwd=folder,
                env={},
                capture_output=True,
                check=True,
            )
