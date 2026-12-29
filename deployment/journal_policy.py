"""Render the journal role offline. Never accept certificates or keys here."""

import argparse
import json
import re

from recovery_setup import allow, policy

REGION = "eu-central-1"
SUBJECT = "aws:PrincipalTag/x509Subject/CN"
ISSUER = "aws:PrincipalTag/x509Issuer/CN"
IDENTIFIER = r"[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}"


def _check_arn(account, kind, arn):
    prefix = f"arn:aws:rolesanywhere:{REGION}:{account}:{kind}/"
    if not re.fullmatch("[0-9]{12}", account) or not re.fullmatch(
        re.escape(prefix) + IDENTIFIER, arn
    ):
        raise ValueError("Invalid journal identity")


def _profile(account):
    return dict(
        name="tea-journal",
        roleArns=[f"arn:aws:iam::{account}:role/tea-journal"],
        durationSeconds=900,
        acceptRoleSessionName=False,
        enabled=False,
    )


def render(account, anchor, client, bucket):
    """Return one trust policy, role policy and disabled CreateProfile request."""
    _check_arn(account, "trust-anchor", anchor)
    if not re.fullmatch("tea-journal-[0-9a-f]{16}", client) or not re.fullmatch(
        "[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket
    ):
        raise ValueError("Invalid journal target")
    trust = policy(
        dict(
            Effect="Allow",
            Principal={"Service": "rolesanywhere.amazonaws.com"},
            Action=["sts:AssumeRole", "sts:SetSourceIdentity", "sts:TagSession"],
            Condition={
                "ArnEquals": {"aws:SourceArn": anchor},
                "StringEquals": {
                    "aws:SourceAccount": account,
                    ISSUER: "tea-journal-ca",
                    SUBJECT: client,
                },
            },
        )
    )
    prefix = f"arn:aws:s3:::{bucket}/removals/"
    # IAM wildcards enforce width. The application formats the decimal position.
    event = prefix + "?" * 20 + ".json"
    read, write = "s3:GetObject", "s3:PutObject"

    def require(key, value, action="*"):
        # A separate deny per key also rejects a missing value.
        return dict(
            Effect="Deny",
            Action=action,
            Resource="*",
            Condition={"StringNotEquals": {key: value}},
        )

    permissions = policy(
        allow(read, event),
        allow(write, event, StringEquals={"s3:if-none-match": "*"}),
        dict(Effect="Deny", NotAction=[read, write], Resource="*"),
        dict(Effect="Deny", Action="*", NotResource=event),
        dict(Effect="Deny", Action="*", Resource=prefix + "*/*"),
        dict(
            Effect="Deny",
            Action="*",
            Resource="*",
            Condition={"BoolIfExists": {"aws:SecureTransport": "false"}},
        ),
        require("s3:if-none-match", "*", write),
        require("s3:ResourceAccount", account, [read, write]),
        require("aws:RequestedRegion", REGION),
        require(SUBJECT, client),
    )
    return dict(trust=trust, permissions=permissions, profile=_profile(account))


def verify_profile(account, profile_arn, inventory, *, enabled):
    """Check a complete Frankfurt ListProfiles result against an independent pin."""
    _check_arn(account, "profile", profile_arn)
    expected = _profile(account)
    expected.update(profileArn=profile_arn, enabled=enabled)
    role = expected["roleArns"][0]
    # SourceArn identifies the anchor. It cannot distinguish two profiles.
    if (
        type(enabled) is not bool
        or "nextToken" in inventory
        or "NextToken" in inventory
    ):
        raise ValueError("Incomplete journal profile check")
    matches = []
    for row in inventory["profiles"]:
        if not isinstance(row.get("roleArns"), list):
            raise ValueError("Missing profile roles")
        if role in row["roleArns"] or row["profileArn"] == profile_arn:
            matches.append(row)
    if len(matches) != 1:
        raise ValueError("Expected one journal profile")
    actual = matches[0]
    if (
        any(
            type(actual.get(k)) is not type(v) or actual[k] != v
            for k, v in expected.items()
        )
        or actual.get("managedPolicyArns")
        or actual.get("sessionPolicy")
        or actual.get("aliasArn")
    ):
        raise ValueError("Unexpected journal profile")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for field in ("account", "anchor", "client", "bucket"):
        parser.add_argument("--" + field, required=True)
    print(json.dumps(render(**vars(parser.parse_args())), indent=2))
