import sys
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from promotion import FIELDS, eligible, reviewed_inputs


class Promotion(unittest.TestCase):
    def setUp(self):
        self.operator = {name: "fixture-" + name for name in FIELDS.values()}
        self.public = {
            "TEA_PUBLIC_" + key: self.operator[value] for key, value in FIELDS.items()
        }
        self.public["TEA_PUBLIC_DISPLAY_NAME"] = "Tea Taster"
        self.operator["businessDisclosure"] = "applicable"
        self.manifest = {"current": "1.0.0", "preview": False}
        self.reviewed = reviewed_inputs(self.operator, self.public, self.manifest)

    def test_preview_incomplete_or_conflicting_input_is_not_promotable(self):
        with self.assertRaises(ValueError):
            reviewed_inputs(self.operator, self.public, {"preview": True})
        for key in ("address", "supportEmail", "privacyEmail", "origin", "operator"):
            for value in (None, " ", "different"):
                with self.assertRaises(ValueError):
                    reviewed_inputs(
                        self.operator | {key: value}, self.public, self.manifest
                    )

    def test_business_trio_matches_explicit_applicability(self):
        core = {
            k: v
            for k, v in self.public.items()
            if not k.startswith("TEA_PUBLIC_BUSINESS_")
        }
        personal = self.operator | {"businessDisclosure": "inapplicable"}
        self.assertNotEqual(
            reviewed_inputs(personal, core, self.manifest), self.reviewed
        )
        for owner, profile in (
            (self.operator, core),
            (personal, self.public),
            (personal, core | {"TEA_PUBLIC_BUSINESS_ICO": "partial"}),
            (self.operator | {"businessDisclosure": "pending"}, self.public),
            (self.operator, self.public | {"TEA_PUBLIC_UNRELATED": "extra"}),
        ):
            with self.assertRaises(ValueError):
                reviewed_inputs(owner, profile, self.manifest)

    def test_only_reviewed_inputs_on_first_trusted_main_build(self):
        main = dict(
            GITHUB_EVENT_NAME="push",
            GITHUB_REF="refs/heads/main",
            GITHUB_REPOSITORY_ID="451509933",
            GITHUB_REPOSITORY_OWNER_ID="7629380",
            GITHUB_REF_PROTECTED="true",
            GITHUB_RUN_ATTEMPT="1",
            TEA_REVIEWED_PROFILE=self.reviewed,
        )
        self.assertTrue(eligible(main, self.reviewed))
        for key, value in (
            ("GITHUB_EVENT_NAME", "pull_request"),
            ("GITHUB_EVENT_NAME", "merge_group"),
            ("GITHUB_REF_PROTECTED", "false"),
            ("GITHUB_REF", "refs/heads/preview"),
            ("GITHUB_RUN_ATTEMPT", "2"),
            ("GITHUB_REPOSITORY_ID", "451509932"),
            ("GITHUB_REPOSITORY_OWNER_ID", "123"),
            ("TEA_REVIEWED_PROFILE", ""),
        ):
            self.assertFalse(eligible(main | {key: value}, self.reviewed))
        changed = reviewed_inputs(
            self.operator, self.public, self.manifest | {"current": "1.0.1"}
        )
        self.assertFalse(eligible(main, changed))
