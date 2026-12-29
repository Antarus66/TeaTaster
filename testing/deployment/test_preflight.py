"""Offline release packaging and provider boundary checks."""

from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch
from urllib.request import Request
from zipfile import ZipFile

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from authority import OWNER
from costs import estimate, pressure, LINES, METERS
from github_reader import Downloads, GitHub, WORKFLOWS
from image_worker import ImageWorker
from preflight import FILES, package, profile
from release_runtime import invoke


class Preflight(unittest.TestCase):
    def test_controller_is_reproducible_and_closed_without_bindings(self):
        blob = package(ROOT)
        self.assertEqual(blob, package(ROOT))
        with tempfile.TemporaryDirectory() as output, ZipFile(BytesIO(blob)) as archive:
            self.assertEqual(set(archive.namelist()), FILES)
            self.assertIn("backend/config/flag_keys.py", FILES)
            self.assertFalse(
                any(x.endswith((".json", ".env", ".pem", ".sh")) for x in FILES)
            )
            archive.extractall(output)
            code = """
import sys
sys.path.insert(0,sys.argv[1])
from deployment.release_runtime import handler
from config.social import PRODUCTION_PROVIDERS
assert PRODUCTION_PROVIDERS == ("github",)
assert handler({"secret":"do-not-return"},None) == {
    "verified":False,"reason":"Release blocked. Check the protected audit trail."
}
"""
            subprocess.run(
                [sys.executable, "-I", "-B", "-S", "-c", code, output],
                cwd=output,
                check=True,
            )

    def test_missing_contact_fields_are_redacted(self):
        with tempfile.TemporaryDirectory() as output:
            root = Path(output)
            legal = root / "docs/legal"
            (legal / "1.0.0").mkdir(parents=True)
            (root / "deployment").mkdir()
            (root / "deployment/operator.json").write_text(
                json.dumps(
                    dict(
                        businessDisclosure="applicable",
                        operator="sensitive",
                        address=None,
                    )
                )
            )
            (legal / "manifest.json").write_text(
                json.dumps(dict(current="1.0.0", preview=True))
            )
            (legal / "releases.json").write_text(
                json.dumps(
                    dict(
                        current="1.0.0", releases=[dict(version="1.0.0", preview=True)]
                    )
                )
            )
            result = profile(root)
            self.assertTrue(result["preview"])
            self.assertFalse(result["matched"])
            self.assertNotIn("sensitive", str(result))
            self.assertIn("privacyEmail", result["missing"])
            self.assertIn("address", result["missing"])

    def test_price_review_includes_renewals_and_one_time_fees(self):
        lines = dict.fromkeys(LINES, 0) | dict(
            hosting=1500,
            domain_first_year=1000,
            domain_renewal=1200,
            tax=400,
            one_time=50,
        )
        self.assertEqual(
            estimate(lines),
            dict(within_plan=True, monthly_cents=2000, initial_cents=2950),
        )
        boundary = lines | dict(edge=500)
        self.assertEqual(estimate(boundary)["monthly_cents"], 2500)
        self.assertTrue(estimate(boundary)["within_plan"])
        self.assertFalse(estimate(boundary | dict(domain_renewal=1201))["within_plan"])
        self.assertFalse(estimate(lines | dict(hosting=1501))["within_plan"])
        for bad in (
            dict(tax=True),
            dict(hosting=None),
            dict(storage=-1),
            dict(other=0),
        ):
            with self.assertRaises(ValueError):
                estimate(lines | bad)

    def test_no_inferred_free_allowances(self):
        values = {k: dict(used=69, projected=90, limit=100) for k in METERS}
        self.assertEqual(pressure(values), {})
        values["compute"]["used"] = 70
        values["transfer"]["used"] = 90
        values["storage"]["projected"] = 100
        self.assertEqual(
            pressure(values), dict(compute="70%", transfer="90%", storage="exhaustion")
        )
        values.pop("compute")
        with self.assertRaises(ValueError):
            pressure(values)

    def test_numbered_controller_and_role_match_before_access(self):
        settings = dict(
            TEA_ENVIRONMENT="tea-prepare",
            TEA_CONTROLLER_VERSION_ARN="arn:aws:lambda:eu-west-1:123456789012:function:tea-prepare:2",
        )
        bindings = Mock()
        for last in ("tea-admission:2", "tea-prepare:1", "tea-prepare:$LATEST"):
            context = Mock(
                invoked_function_arn="arn:aws:lambda:eu-west-1:123456789012:function:"
                + last
            )
            with self.assertRaises(ValueError):
                invoke({}, context, bindings, settings)
        self.assertFalse(bindings.mock_calls)


class Providers(unittest.TestCase):
    def setUp(self):
        self.revision = "a" * 40
        self.environment = "tea-prepare"
        self.observed = dict(
            revision=self.revision,
            environment=self.environment,
            default_branch="main",
            branches=["main"],
            required_ci="Tea Taster CI",
            complete=True,
            bypass=False,
            reviewers_available=False,
            writers=[OWNER],
            protected_workflows=True,
        )
        self.protections = Mock(return_value=self.observed)
        self.reader = GitHub(
            "fixture",
            dict.fromkeys(WORKFLOWS, sha256(b"reviewed").hexdigest()),
            self.protections,
        )
        self.reader.request = Mock(side_effect=lambda *args: BytesIO(b"reviewed"))

    def trusted(self):
        return self.reader.trusted_workflows(self.revision, self.environment)

    def test_no_reviewers_requires_verified_sole_writer_boundary(self):
        self.assertTrue(self.trusted())
        for change in (
            dict(writers=[OWNER, "unreviewed"]),
            dict(protected_workflows=False),
            dict(bypass=True),
            dict(complete=False),
            dict(reviewers_available=None),
            dict(branches=["main", "develop"]),
            dict(revision="b" * 40),
            dict(reviewers_available=True, reviewer_rule_usable=False),
        ):
            self.protections.return_value = self.observed | change
            self.assertFalse(self.trusted())
        self.protections.return_value = self.observed | dict(
            reviewers_available=True, reviewer_rule_usable=True
        )
        self.assertTrue(self.trusted())
        self.reader.pins["deploy.yml"] = "f" * 64
        self.assertFalse(self.trusted())

    def test_repository_identity_and_nested_requests_use_canonical_paths(self):
        reader = GitHub("fixture", {}, self.protections)
        base = "https://api.github.com/repos/Antarus66/TeaTaster"
        with patch.object(reader.http, "open") as send:
            for path, suffix in (
                ("", ""),
                ("branches/main", "/branches/main"),
                ("rulesets?per_page=100", "/rulesets?per_page=100"),
            ):
                with self.subTest(path=path):
                    reader.request(path)
                    request = send.call_args.args[0]
                    self.assertEqual(request.full_url, base + suffix)
                    self.assertEqual(
                        request.get_header("Authorization"), "Bearer fixture"
                    )

    def test_artifact_redirect_omits_authentication(self):
        request = Request(
            "https://api.github.com/", headers={"Authorization": "Bearer fixture"}
        )
        redirect = Downloads()
        signed = redirect.redirect_request(
            request, None, 302, "", {}, "https://a.blob.core.windows.net/signed"
        )
        self.assertFalse(signed.has_header("Authorization"))
        for bad in (
            "http://a.blob.core.windows.net/s",
            "https://githubusercontent.com.other.test/a",
            "https://user@a.blob.core.windows.net/s",
        ):
            with self.assertRaises(ValueError):
                redirect.redirect_request(request, None, 302, "", {}, bad)

    def test_incomplete_remote_inventory_denied(self):
        self.reader.get = Mock(return_value={"jobs": [{}], "total_count": 2})
        with self.assertRaises(ValueError):
            self.reader.jobs(1)

    def test_isolated_worker_never_runs_images_or_registers_partial_set(self):
        worker = ImageWorker("eu-west-1", "tea")
        image = "sha256:" + "b" * 64
        with patch.object(worker, "execute", return_value=b"other") as execute:
            with self.assertRaises(ValueError):
                worker.load_verified(Path("web.tar"), image)
            execute.side_effect = (
                lambda cmd: json.dumps(
                    [dict(Os="linux", Architecture="amd64", Id=image)]
                ).encode()
                if "inspect" in cmd
                else b""
            )
            worker.load_verified(Path("web.tar"), image)
            with self.assertRaises(ValueError):
                worker.push("tea", "web", image)
            for name in ("api", "gateway"):
                worker.load_verified(Path(name + ".tar"), image)
            with self.assertRaises(ValueError):
                worker.push("unrelated", "web", image)
            worker.push("tea", "web", image)
            commands = [call.args[0] for call in execute.call_args_list]
            self.assertEqual(
                commands[-1][:3], ["aws", "lightsail", "push-container-image"]
            )
            self.assertFalse(any("run" in cmd for cmd in commands))


class EvidencePermissions(unittest.TestCase):
    def test_separate_proof_writers_and_immutable_candidates(self):
        from evidence_policy import render

        roles = render("example-evidence", "tea")
        for role, expected in {
            "initialize": {"state"},
            "prepare": {"decisions", "state", "candidates", "inspection-requests"},
            "admission": {"decisions", "state", "smoke", "approved"},
            **{
                name: {name}
                for name in ("submitted", "verified", "bursts", "observations")
            },
        }.items():
            writable = set()
            for rule in roles[role]["Statement"]:
                if rule["Effect"] != "Allow" or "s3:PutObject" not in rule["Action"]:
                    continue
                for target in rule["Resource"]:
                    base = "arn:aws:s3:::example-evidence/releases/tea/"
                    self.assertTrue(target.startswith(base))
                    name = target[len(base) :].split("/")[0].removesuffix(".json")
                    writable.add(name)
                    when = rule["Condition"]
                    self.assertEqual(
                        when["StringEquals"]["s3:x-amz-server-side-encryption"],
                        "AES256",
                    )
                    if "Null" in when:
                        self.assertEqual(when["Null"], {"s3:if-match": "false"})
                        self.assertIn(
                            name,
                            {
                                "state",
                                "submitted",
                                "verified",
                                "bursts",
                                "observations",
                            },
                        )
                    else:
                        self.assertEqual(when["StringEquals"]["s3:if-none-match"], "*")
            self.assertEqual(writable, expected)
        for bucket, service in (("bad*", "tea"), ("example-evidence", "../other")):
            with self.assertRaises(ValueError):
                render(bucket, service)
