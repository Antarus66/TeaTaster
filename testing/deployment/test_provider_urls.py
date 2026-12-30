import json
import subprocess
import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider_urls import registration_urls


class ProviderRegistrationTests(unittest.TestCase):
    def setUp(self):
        self.path = ROOT / "deployment/config.example.json"
        self.config = json.loads(self.path.read_text())
        self.manifest = json.loads((ROOT / "docs/legal/manifest.json").read_text())

    def test_exact_urls_and_providers(self):
        origin = "https://tea.example.test"
        approved = [row | {"preview": False} for row in self.manifest["documents"]]
        result = registration_urls(
            self.config | {"PUBLIC_ORIGIN": origin},
            self.manifest | {"preview": False, "documents": approved},
            preview=False,
        )
        self.assertEqual(
            result,
            {
                "preview": False,
                "home": origin + "/",
                "privacy": origin + "/privacy",
                "terms": origin + "/terms",
                "deletionInstructions": origin + "/privacy#data-deletion",
                "callbacks": {"github": origin + "/accounts/github/login/callback/"},
            },
        )

    def test_origin_and_document_drift(self):
        for change in (
            {"PUBLIC_ORIGIN": "http://tea.example.test"},
            {"PUBLIC_ORIGIN": "https://tea.example.test/other"},
            {"ALLOWED_HOSTS": "other.example.test"},
            {"LOCAL_GITHUB_CALLBACK": "1"},
            {"PRIVACY_URL": "https://other.example.test"},
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                registration_urls(self.config | change, self.manifest, preview=True)
        for kind in ("privacy", "terms"):
            for language in ("en", "uk", "cs"):
                damaged = [
                    row
                    for row in self.manifest["documents"]
                    if (row["kind"], row["language"]) != (kind, language)
                ]
                with (
                    self.subTest(kind=kind, language=language),
                    self.assertRaises(ValueError),
                ):
                    registration_urls(
                        self.config,
                        self.manifest | {"documents": damaged},
                        preview=True,
                    )

    def test_preview_cannot_supply_production_urls(self):
        with self.assertRaises(ValueError):
            registration_urls(
                self.config, self.manifest | {"preview": True}, preview=False
            )
        result = subprocess.run(
            [
                sys.executable,
                "-B",
                "deployment/provider_urls.py",
                "--config",
                str(self.path),
            ],
            cwd=ROOT,
            capture_output=True,
            text=True,
        )
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(result.stdout, "")
        self.assertNotIn(self.config["PUBLIC_ORIGIN"], result.stderr)


class DomainPreviewTests(unittest.TestCase):
    def test_planned_aliases_and_registration_are_preview_only(self):
        from domain_preview import preview
        from deployment.edge.policy import viewer_code

        plan = json.loads((ROOT / "deployment/domain-plan.json").read_text())
        config = json.loads((ROOT / "deployment/config.example.json").read_text())
        manifest = json.loads((ROOT / "docs/legal/manifest.json").read_text())
        result = preview(plan, config, manifest)
        self.assertTrue(result["preview"])
        self.assertFalse(result["release_authorized"])
        self.assertTrue(result["providers"]["preview"])
        operator = json.loads((ROOT / "deployment/operator.json").read_text())
        for key, field in (("OPERATOR_NAME", "operator"), ("RIGHTS_HOLDER", "rightsHolder"),
                           ("BUSINESS_ICO", "ico"), ("BUSINESS_REGISTRY", "registry"),
                           ("BUSINESS_ADDRESS", "address")):
            self.assertEqual(result["planned"]["TEA_PUBLIC_" + key], operator[field])
        host = result["planned"]["PUBLIC_HOST"]
        self.assertEqual(host, "www.teawheel.com")
        self.assertEqual(operator["origin"],"https://"+host)
        self.assertEqual(result["planned"]["TEA_PUBLIC_SUPPORT_EMAIL"], "support@teawheel.com")
        self.assertEqual(result["planned"]["TEA_PUBLIC_PRIVACY_EMAIL"], "privacy@teawheel.com")
        self.assertEqual(result["providers"]["deletionInstructions"], operator["origin"]+"/privacy#data-deletion")
        self.assertIn(host.encode(), viewer_code(host))
        for name, url in result["providers"]["callbacks"].items():
            self.assertEqual(url, f"https://{host}/accounts/{name}/login/callback/")
        for change in (
            {"preview": False},
            {"forwardTo": "private@example.invalid"},
            {"host":"teawheel.com"},
            {"host":"www.other.invalid"},
            {"supportEmail":"support@www.teawheel.com"},
            {"privacyEmail":"privacy@www.teawheel.com"},
            {"supportEmail": plan["privacyEmail"]},
            {"privacyEmail": "privacy@example.invalid"},
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                preview(plan | change, config, manifest)
