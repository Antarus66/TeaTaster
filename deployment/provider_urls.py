"""Print public OAuth registration URLs without reading provider secrets."""

import argparse
import json
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "backend"))
from config.deployment import validate_config
from config.social import PRODUCTION_PROVIDERS


def registration_urls(config, manifest, *, preview):
    if not isinstance(config, dict):
        raise ValueError("config.json")
    host = validate_config({key: str(value) for key, value in config.items()})
    origin = "https://" + host
    version = manifest["current"]
    if not preview and manifest["preview"] is not False:
        raise ValueError("unapproved notices")
    for kind in ("privacy", "terms"):
        expected = {
            f"/{kind}?lang={language}&version={version}"
            for language in ("en", "uk", "cs")
        }
        paths = {
            row["path"]
            for row in manifest["documents"]
            if row["kind"] == kind
            and row["version"] == version
            and (preview or row["preview"] is False)
        }
        if paths != expected:
            raise ValueError("missing provider documents")
    privacy = origin + "/privacy"
    return {
        "preview": preview,
        "home": origin + "/",
        "privacy": privacy,
        "terms": origin + "/terms",
        "deletionInstructions": privacy + "#data-deletion",
        "callbacks": {
            provider: f"{origin}/accounts/{provider}/login/callback/"
            for provider in PRODUCTION_PROVIDERS
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--config", type=Path, help="Production gateway config.json")
    source.add_argument("--preview", action="store_true", help="Use example URLs only")
    args = parser.parse_args()
    try:
        path = args.config or ROOT / "deployment/config.example.json"
        config = json.loads(path.read_text())
        manifest = json.loads((ROOT / "docs/legal/manifest.json").read_text())
        urls = registration_urls(config, manifest, preview=args.preview)
        # Check both snapshots and the approved public profile before
        # printing any production addresses.
        command = ["node", "docs/legal/build.mjs"]
        if not args.preview:
            command.append("--release")
        public = {
            key: value
            for key, value in os.environ.items()
            if key.startswith("TEA_PUBLIC_") or key == "PATH"
        }
        subprocess.run(
            command,
            cwd=ROOT,
            check=True,
            capture_output=True,
            env=public | {"PUBLIC_ORIGIN": config["PUBLIC_ORIGIN"]},
        )
    except (OSError, ValueError, KeyError, TypeError, subprocess.CalledProcessError):
        sys.exit(
            "Check the gateway configuration, public identity and effective notices."
        )
    print(json.dumps(urls, indent=2))


if __name__ == "__main__":
    main()
