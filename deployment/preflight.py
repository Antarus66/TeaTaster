"""Inspect a checkout or package the controller for offline review. No network."""

import argparse
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import subprocess
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

from authority import REPO
from costs import HOSTING_LIMIT, MONTHLY_LIMIT, LINES
from github_reader import WORKFLOWS
from promotion import FIELDS, ROOT, reviewed_inputs


MODULES = (
    "authority",
    "builds",
    "cloud",
    "controller",
    "costs",
    "dispatch",
    "github_reader",
    "journal",
    "launch",
    "monitor",
    "performance",
    "recovery",
    "release",
    "release_runtime",
    "release_store",
    "snapshot",
)
FILES = {f"deployment/{name}.py" for name in MODULES} | {
    f"backend/config/{name}.py"
    for name in ("__init__", "deployment", "flag_keys", "mail_settings", "managed", "social")
}


def package(root):
    buffer = BytesIO()
    with ZipFile(buffer, "w") as archive:
        for name in sorted(FILES):
            path = root / name
            if path.resolve() != path or not path.is_file():
                raise ValueError("Unexpected controller source")
            info = ZipInfo(name)
            info.external_attr = 0o100644 << 16
            archive.writestr(info, path.read_bytes(), compress_type=ZIP_DEFLATED)
    return buffer.getvalue()


def profile(root):
    operator = json.loads((root / "deployment/operator.json").read_text())
    legal = root / "docs/legal"
    manifest = json.loads((legal / "manifest.json").read_text())
    current = manifest["current"]
    releases = json.loads((legal / "releases.json").read_text())
    (notice,) = (v for v in releases["releases"] if v["version"] == current)
    if current != releases["current"] or not all(
        i.isdigit() for i in current.split(".")
    ):
        raise ValueError("Inconsistent notice version")
    missing = sorted(
        field
        for name, field in FIELDS.items()
        if (
            not name.startswith("BUSINESS_")
            or operator.get("businessDisclosure") != "inapplicable"
        )
        and not str(operator.get(field) or "").strip()
    )
    public_file = legal / current / "public.json"
    public = json.loads(public_file.read_text()) if public_file.is_file() else {}
    try:
        fingerprint = reviewed_inputs(operator, public, manifest)
    except ValueError:
        fingerprint = None
    preview = manifest.get("preview") is not False or notice.get("preview") is not False
    return dict(
        missing=missing, preview=preview, matched=bool(fingerprint and not preview)
    )


def inspect(root, bundle):
    def git(*args):
        return subprocess.check_output(
            ["git", *args], cwd=root, text=True, stderr=subprocess.DEVNULL
        ).strip()

    cached = git("branch", "-r", "--list", "origin/main", "--format=%(objectname)")
    return dict(
        scope="offline",
        release_authorized=False,
        provider_state="unchecked",
        repository_expected=REPO,
        revision=git("rev-parse", "HEAD"),
        tracked_and_untracked_clean=not git("status", "--porcelain"),
        cached_origin_main=cached or None,
        public_profile=profile(root),
        controller_sha256=sha256(bundle).hexdigest(),
        workflow_pins={
            name: sha256((root / ".github/workflows" / name).read_bytes()).hexdigest()
            for name in sorted(WORKFLOWS)
        },
        limits_usd_cents=dict(hosting=HOSTING_LIMIT, monthly=MONTHLY_LIMIT),
        prices_usd_cents=dict.fromkeys(sorted(LINES)),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--bundle", type=Path, help="New ZIP file outside this checkout"
    )
    args = parser.parse_args()
    archive = package(ROOT)
    checkpoint = inspect(ROOT, archive)
    if args.bundle:
        if (
            args.bundle.resolve().is_relative_to(ROOT)
            or not checkpoint["tracked_and_untracked_clean"]
        ):
            parser.error("Use a clean checkout and a new path outside it")
        with args.bundle.open("xb") as file:
            file.write(archive)
    print(json.dumps(checkpoint, indent=2))
