"""Render proposed AWS role documents locally. No credentials or AWS calls."""

import argparse
import json
import re

ISSUER = "token.actions.githubusercontent.com"
REPO = "Antarus66/TeaTaster"
MAIN = "refs/heads/main"
OWNER = "7629380"
REPOSITORY = "451509933"
CALLERS = {"tea-prepare": "Prepare release", "tea-admission": "Deploy production"}


def release_role(environment, controller):
    target = re.fullmatch(
        r"arn:aws:lambda:(eu-[a-z]+-[0-9]):([0-9]{12}):function:(tea-[a-z-]+):[1-9][0-9]*",
        controller,
    )
    if environment not in CALLERS or not target or target[3] != environment:
        raise ValueError("Require the matching numbered release controller")
    conditions = {
        "aud": "sts.amazonaws.com",
        "sub": f"repo:{REPO}:environment:{environment}",
        "repository": REPO,
        "repository_owner_id": OWNER,
        "repository_id": REPOSITORY,
        "actor_id": OWNER,
        "environment": environment,
        "ref": MAIN,
        "workflow": list(CALLERS.values())
        if environment == "tea-prepare"
        else CALLERS[environment],
        "job_workflow_ref": f"{REPO}/.github/workflows/protected-release.yml@{MAIN}",
    }
    trust = {
        "Effect": "Allow",
        "Principal": {"Federated": f"arn:aws:iam::{target[2]}:oidc-provider/{ISSUER}"},
        "Action": "sts:AssumeRoleWithWebIdentity",
        "Condition": {
            "StringEquals": {f"{ISSUER}:{k}": v for k, v in conditions.items()}
        },
    }
    invoke = {
        "Effect": "Allow",
        "Action": "lambda:InvokeFunction",
        "Resource": controller,
    }
    return {
        "trust": {"Version": "2012-10-17", "Statement": [trust]},
        "permissions": {"Version": "2012-10-17", "Statement": [invoke]},
    }


def render(prepare, admission):
    roles = {
        "tea-prepare": release_role("tea-prepare", prepare),
        "tea-admission": release_role("tea-admission", admission),
    }
    if prepare.split(":")[3:5] != admission.split(":")[3:5]:
        raise ValueError("Different release account or region")
    return roles


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare", required=True)
    parser.add_argument("--admission", required=True)
    args = parser.parse_args()
    print(json.dumps(render(args.prepare, args.admission), indent=2))
