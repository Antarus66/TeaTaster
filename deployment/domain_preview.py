"""Render planned public addresses offline. Never write a release profile."""

import json

from provider_urls import ROOT, registration_urls
from promotion import FIELDS


def preview(plan, config, manifest):
    fields = {"preview", "displayName", "host", "supportEmail", "privacyEmail", "registrationParagraph"}
    if set(plan) != fields or plan["preview"] is not True:
        raise ValueError("Expected a domain preview")
    operator = json.loads((ROOT / "deployment/operator.json").read_text())
    business = {
        "TEA_PUBLIC_" + key: operator[field]
        for key, field in FIELDS.items()
        if field in {"operator", "rightsHolder", "ico", "registry", "address"}
    }
    if operator["businessDisclosure"] != "applicable" or not all(business.values()):
        raise ValueError("Incomplete business profile")
    host = plan["host"]
    origin = "https://" + host
    if not host.startswith("www.") or origin != operator["origin"]:
        raise ValueError("Unexpected website origin")
    mail_domain = host.removeprefix("www.")
    for role in ("support", "privacy"):
        contact = plan[role + "Email"]
        if contact != operator[role + "Email"] or contact != role + "@" + mail_domain:
            raise ValueError("Unexpected contact alias")
    urls = registration_urls(config | {"PUBLIC_ORIGIN": origin}, manifest, preview=True)
    return {
        "preview": True,
        "release_authorized": False,
        "planned": {
            **business,
            "PUBLIC_HOST": host,
            "TEA_PUBLIC_DISPLAY_NAME": plan["displayName"],
            "PUBLIC_ORIGIN": origin,
            "TEA_PUBLIC_ORIGIN": origin,
            "TEA_PUBLIC_SUPPORT_EMAIL": plan["supportEmail"],
            "TEA_PUBLIC_PRIVACY_EMAIL": plan["privacyEmail"],
        },
        "providers": urls,
    }


if __name__ == "__main__":
    result = preview(
        json.loads((ROOT / "deployment/domain-plan.json").read_text()),
        json.loads((ROOT / "deployment/config.example.json").read_text()),
        json.loads((ROOT / "docs/legal/manifest.json").read_text()),
    )
    print(json.dumps(result, indent=2))
