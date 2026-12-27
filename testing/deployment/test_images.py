"""Verify image packaging with a synthetic profile and no network, registry or credentials."""

import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from cloud import verify_archive
from promotion import FIELDS, reviewed_inputs


class Images(unittest.TestCase):
    def package(self, *, registered=True, preview=False, event="push", changed=False):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            version = "1.0.0"
            legal = root / "docs/legal"
            (legal / version).mkdir(parents=True)
            (root / "frontend").mkdir()
            (root / "deployment").mkdir()
            (root / "testing/deployment").mkdir(parents=True)
            shutil.copyfile(
                ROOT / "deployment/promotion.py", root / "deployment/promotion.py"
            )
            (root / "testing/deployment/cloud_smoke.py").touch()
            operator = {name: "synthetic-" + name for name in FIELDS.values()}
            operator["businessDisclosure"] = (
                "applicable" if registered else "inapplicable"
            )
            public = {
                "TEA_PUBLIC_" + key: operator[name]
                for key, name in FIELDS.items()
                if registered or not key.startswith("BUSINESS_")
            }
            public["TEA_PUBLIC_DISPLAY_NAME"] = "Fixture"
            active = {"current": version, "preview": preview}
            reviewed = reviewed_inputs(operator, public, active | {"preview": False})
            if changed:
                operator["privacyEmail"] = None
            for path, data in (
                (
                    legal / "releases.json",
                    {
                        "current": version,
                        "releases": [{"version": version, "preview": preview}],
                    },
                ),
                (legal / "manifest.json", active),
                (legal / version / "public.json", public),
                (root / "deployment/operator.json", operator),
            ):
                path.write_text(json.dumps(data))

            # Legal generation and real containers are exercised separately in the same CI job.
            for name in ("npm", "node", "docker"):
                command = root / name
                command.write_text("""#!/bin/sh
set -eu
case "$1" in
build) echo "$*" >>builds ;;
image)
    case "$2" in
    inspect)
        case "$4" in
        *Architecture*) echo linux/amd64 ;;
        *) printf 'sha256:%064d\\n' 0 ;;
        esac ;;
    save) printf 'fixture' >"$4" ;;
    *) exit 2 ;;
    esac ;;
esac
""")
                command.chmod(0o700)
            revision = "c" * 40
            subprocess.run(
                ["bash", str(ROOT / "testing/deployment/images.sh")],
                cwd=root,
                env={
                    "PATH": str(root) + os.pathsep + os.environ["PATH"],
                    "RUNNER_TEMP": tmp,
                    "GITHUB_SHA": revision,
                    "GITHUB_OUTPUT": str(root / "result"),
                    "GITHUB_REF": "refs/heads/main",
                    "GITHUB_EVENT_NAME": event,
                    "GITHUB_REF_PROTECTED": "true",
                    "GITHUB_REPOSITORY_ID": "451509933",
                    "GITHUB_REPOSITORY_OWNER_ID": "7629380",
                    "GITHUB_RUN_ATTEMPT": "1",
                    "TEA_REVIEWED_PROFILE": reviewed,
                },
                check=True,
                capture_output=True,
            )
            builds = (root / "builds").read_text().splitlines()
            self.assertEqual(len(builds), 3)
            self.assertTrue(all("--platform linux/amd64" in b for b in builds))
            self.assertEqual(
                "TEA_PUBLIC_BUSINESS_ICO" in builds[0], registered and not preview
            )
            self.assertNotIn("TEA_PUBLIC", "".join(builds[1:]))
            allowed = event == "push" and not preview and not changed
            self.assertEqual(
                (root / "result").read_text().strip(),
                "eligible=" + str(allowed).lower(),
            )
            release = root / "tea-release"
            self.assertEqual(release.exists(), allowed)
            if allowed:
                digest = "sha256:" + "a" * 64
                self.assertEqual(
                    set(verify_archive(release, revision, digest, digest)),
                    {"api", "web", "gateway"},
                )

    def test_only_approved_pushes_can_package_images(self):
        for inputs in (
            {},
            {"registered": False},
            {"changed": True},
            {"preview": True},
            {"event": "pull_request"},
            {"event": "merge_group"},
        ):
            with self.subTest(inputs=inputs):
                self.package(**inputs)
