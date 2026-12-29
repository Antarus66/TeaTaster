"""Identity-only check. Mirror in both protected jobs without checking out code."""

import json
import os
from pathlib import Path
import re
from urllib.error import HTTPError
from urllib.parse import parse_qsl, urlencode, urlsplit
from urllib.request import HTTPRedirectHandler, ProxyHandler, Request, build_opener
from xml.etree import ElementTree

REGION = "eu-central-1"
REPO = "Antarus66/TeaTaster"
MAIN = "refs/heads/main"
AUDIENCE = "sts.amazonaws.com"
DENY = {"Effect": "Deny", "Action": "*", "Resource": "*"}


def require(ok):
    if not ok:
        raise ValueError("Unexpected identity")


def targets(env):
    sha = env["GITHUB_SHA"]
    require(re.fullmatch("[0-9a-f]{40}", sha))
    require(re.fullmatch("[0-9]{12}", env["TEA_AWS_ACCOUNT"]))
    require(re.fullmatch("[1-9][0-9]*", env["GITHUB_RUN_ID"]))
    require(env["TEA_REGION"] == REGION and env["GITHUB_RUN_ATTEMPT"] == "1")
    require(env["GITHUB_REF"] == MAIN and env["GITHUB_REF_PROTECTED"] == "true")
    require(
        env["GITHUB_REPOSITORY"] == REPO and env["GITHUB_REPOSITORY_ID"] == "451509933"
    )
    require(env["GITHUB_REPOSITORY_OWNER_ID"] == env["GITHUB_ACTOR_ID"] == "7629380")
    require(env["GITHUB_ACTOR"] == env["GITHUB_TRIGGERING_ACTOR"] == "Antarus66")
    require(env["GITHUB_EVENT_NAME"] == "workflow_dispatch")
    modes = {
        "tea-prepare": (
            "prepare",
            dict(revision=sha, identity_only="true", maintenance="false"),
        ),
        "tea-admission": (
            "deploy",
            dict(revision=sha, operation="check-identity", candidate="identity-only"),
        ),
        "tea-backup": ("recovery", dict(operation="check-backup")),
        "tea-drill": ("recovery", dict(operation="check-drill")),
    }
    caller, inputs = modes[env["TEA_ENVIRONMENT"]]
    require(
        env["GITHUB_WORKFLOW_REF"] == f"{REPO}/.github/workflows/{caller}.yml@{MAIN}"
    )
    require(json.loads(Path(env["GITHUB_EVENT_PATH"]).read_bytes())["inputs"] == inputs)
    return modes.keys()


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise ValueError("Redirect denied")


def request_token(env, opener):
    url = urlsplit(env["ACTIONS_ID_TOKEN_REQUEST_URL"])
    require(
        url.scheme == "https" and url.netloc.endswith(".actions.githubusercontent.com")
    )
    require(url.hostname == url.netloc and not url.fragment)
    require(
        not any(
            k.lower() == "audience"
            for k, _ in parse_qsl(url.query, keep_blank_values=True)
        )
    )
    query = (url.query + "&" if url.query else "") + "audience=" + AUDIENCE
    auth = "Bearer " + env["ACTIONS_ID_TOKEN_REQUEST_TOKEN"]
    request = Request(
        url._replace(query=query).geturl(), headers={"Authorization": auth}
    )
    with opener.open(request, timeout=10) as response:
        token = json.loads(response.read(65536))["value"]
    require(isinstance(token, str) and 4 <= len(token) <= 20000)
    return token


def check_role(env, opener, token, role):
    account = env["TEA_AWS_ACCOUNT"]
    session = "tea-check-" + env["GITHUB_RUN_ID"]
    own = role == env["TEA_ENVIRONMENT"]
    data = urlencode(
        dict(
            Action="AssumeRoleWithWebIdentity",
            Version="2011-06-15",
            RoleArn=f"arn:aws:iam::{account}:role/{role}",
            RoleSessionName=session,
            WebIdentityToken=token,
            DurationSeconds=900,
            Policy=json.dumps({"Version": "2012-10-17", "Statement": [DENY]}),
        )
    ).encode()
    request = Request(f"https://sts.{REGION}.amazonaws.com/", data=data)
    try:
        with opener.open(request, timeout=10) as response:
            require(own and response.status == 200)
            result = ElementTree.fromstring(response.read(65536)).find(
                "{*}AssumeRoleWithWebIdentityResult"
            )
    except HTTPError as error:
        with error:
            require(not own and error.code == 403)
            body = ElementTree.fromstring(error.read(65536))
            require(body.findtext("{*}Error/{*}Code") == "AccessDenied")
        return
    require(result.findtext("{*}Audience") == AUDIENCE)
    require(
        result.findtext("{*}SubjectFromWebIdentityToken")
        == f"repo:{REPO}:environment:{role}"
    )
    require(
        result.findtext("{*}AssumedRoleUser/{*}Arn")
        == f"arn:aws:sts::{account}:assumed-role/{role}/{session}"
    )


def main():
    try:
        roles = targets(os.environ)
        opener = build_opener(ProxyHandler({}), NoRedirect())
        token = request_token(os.environ, opener)
        for role in roles:
            check_role(os.environ, opener, token, role)
    except Exception:
        raise SystemExit(
            "Identity check failed. Review protected role settings."
        ) from None
    print("Matching identity confirmed. Three cross-role requests denied.")


if __name__ == "__main__":
    main()
