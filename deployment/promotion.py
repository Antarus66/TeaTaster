"""Bind the reviewed public fields to the exact, immutable notice manifest."""

import hashlib
import json
import os
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
FIELDS = {
    "OPERATOR_NAME": "operator",
    "RIGHTS_HOLDER": "rightsHolder",
    "BUSINESS_ADDRESS": "address",
    "BUSINESS_ICO": "ico",
    "BUSINESS_REGISTRY": "registry",
    "ORIGIN": "origin",
    "PRIVACY_EMAIL": "privacyEmail",
    "SUPPORT_EMAIL": "supportEmail",
}


def reviewed_inputs(operator, public, manifest):
    # The legal builder separately checks translations, field formats and dates.
    if manifest.get("preview") is not False:
        raise ValueError("Preview notices are for CI only")
    disclosure = operator.get("businessDisclosure")
    if disclosure not in ("applicable", "inapplicable"):
        raise ValueError("Unresolved business disclosure")
    fields = {
        k: v
        for k, v in FIELDS.items()
        if not k.startswith("BUSINESS_") or disclosure == "applicable"
    }
    if set(public) != {
        "TEA_PUBLIC_DISPLAY_NAME",
        *("TEA_PUBLIC_" + key for key in fields),
    }:
        raise ValueError("Incomplete or unexpected public inputs")
    for key, name in fields.items():
        value = operator.get(name)
        if (
            not isinstance(value, str)
            or not value.strip()
            or public.get("TEA_PUBLIC_" + key) != value
        ):
            raise ValueError("Unverified operator fields")
    encoded = json.dumps(
        [operator, public, manifest], sort_keys=True, separators=(",", ":")
    )
    return hashlib.sha256(encoded.encode()).hexdigest()


def eligible(env, expected):
    return (
        env.get("GITHUB_EVENT_NAME") == "push"
        and env.get("GITHUB_REF") == "refs/heads/main"
        and env.get("GITHUB_REF_PROTECTED") == "true"
        and env.get("GITHUB_REPOSITORY_ID") == "451509933"
        and env.get("GITHUB_REPOSITORY_OWNER_ID") == "7629380"
        and env.get("GITHUB_RUN_ATTEMPT") == "1"
        and env.get("TEA_REVIEWED_PROFILE") == expected
        and bool(re.fullmatch("[0-9a-f]{64}", expected))
    )


def main():
    directory = ROOT / "docs/legal"
    manifest = json.loads((directory / "manifest.json").read_text())
    version = manifest["current"]
    if not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version):
        raise ValueError("Invalid version")
    expected = reviewed_inputs(
        json.loads((ROOT / "deployment/operator.json").read_text()),
        json.loads((directory / version / "public.json").read_text()),
        manifest,
    )
    print("Public profile and notices fingerprint", expected)
    return eligible(os.environ, expected)


if __name__ == "__main__":
    raise SystemExit(0 if main() else 1)
