"""Simulate issuer and regional STS responses. Never contact an identity provider."""

from contextlib import redirect_stderr, redirect_stdout
from io import BytesIO, StringIO
import json
from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError
from urllib.parse import parse_qs

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
import identity_probe as probe

SHA = "a" * 40
ACCOUNT = "123456789012"
URL = "https://example.actions.githubusercontent.com/oidc?api-version=2.0"
CASES = {
    "tea-prepare": (
        "prepare",
        dict(revision=SHA, maintenance="false", identity_only="true"),
    ),
    "tea-admission": (
        "deploy",
        dict(revision=SHA, candidate="identity-only", operation="check-identity"),
    ),
    "tea-backup": ("recovery", dict(operation="check-backup")),
    "tea-drill": ("recovery", dict(operation="check-drill")),
}


def response(data):
    stream = BytesIO(data.encode())
    stream.status = 200
    return stream


def success(role):
    return f"""<AssumeRoleWithWebIdentityResponse xmlns="https://sts.amazonaws.com/doc/2011-06-15/">
      <AssumeRoleWithWebIdentityResult>
        <Audience>sts.amazonaws.com</Audience>
        <SubjectFromWebIdentityToken>repo:Antarus66/TeaTaster:environment:{role}</SubjectFromWebIdentityToken>
        <AssumedRoleUser><Arn>arn:aws:sts::{ACCOUNT}:assumed-role/{role}/tea-check-42</Arn></AssumedRoleUser>
        <Credentials><SessionToken>never-log-credentials</SessionToken></Credentials>
      </AssumeRoleWithWebIdentityResult>
    </AssumeRoleWithWebIdentityResponse>"""


def denial(status=403, code="AccessDenied"):
    data = f'<ErrorResponse xmlns="https://sts.amazonaws.com/doc/2011-06-15/"><Error><Code>{code}</Code><Message>never-log-error</Message></Error></ErrorResponse>'
    return HTTPError(
        "https://sts.eu-central-1.amazonaws.com/", status, "denied", {}, response(data)
    )


class IdentityProbe(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.event = Path(directory.name) / "event.json"
        self.environment("tea-prepare")

    def environment(self, name):
        workflow, inputs = CASES[name]
        self.event.write_text(json.dumps({"inputs": inputs}))
        self.env = dict(
            GITHUB_SHA=SHA,
            GITHUB_REF="refs/heads/main",
            GITHUB_REF_PROTECTED="true",
            GITHUB_ACTOR="Antarus66",
            GITHUB_TRIGGERING_ACTOR="Antarus66",
            GITHUB_REPOSITORY="Antarus66/TeaTaster",
            GITHUB_REPOSITORY_ID="451509933",
            GITHUB_ACTOR_ID="7629380",
            GITHUB_REPOSITORY_OWNER_ID="7629380",
            GITHUB_RUN_ID="42",
            GITHUB_RUN_ATTEMPT="1",
            GITHUB_EVENT_NAME="workflow_dispatch",
            GITHUB_WORKFLOW_REF=f"Antarus66/TeaTaster/.github/workflows/{workflow}.yml@refs/heads/main",
            GITHUB_EVENT_PATH=str(self.event),
            TEA_ENVIRONMENT=name,
            TEA_AWS_ACCOUNT=ACCOUNT,
            TEA_REGION="eu-central-1",
            ACTIONS_ID_TOKEN_REQUEST_URL=URL,
            ACTIONS_ID_TOKEN_REQUEST_TOKEN="never-log-request",
        )

    def run_probe(self, outcomes, ok=False):
        output = StringIO()
        with (
            patch.dict(probe.os.environ, self.env, clear=True),
            patch.object(probe, "build_opener") as factory,
            redirect_stdout(output),
            redirect_stderr(output),
        ):
            factory.return_value.open.side_effect = outcomes
            if ok:
                probe.main()
                self.assertEqual(
                    output.getvalue(),
                    "Matching identity confirmed. Three cross-role requests denied.\n",
                )
            else:
                with self.assertRaises(SystemExit) as caught:
                    probe.main()
                self.assertEqual(
                    str(caught.exception),
                    "Identity check failed. Review protected role settings.",
                )
                self.assertTrue(caught.exception.__suppress_context__)
                self.assertEqual(output.getvalue(), "")
        return factory.return_value.open.call_args_list

    def token(self):
        return response('{"value":"never-log-oidc"}')

    def test_exact_identity_matrix_and_deny_all_session(self):
        for own in CASES:
            with self.subTest(own=own):
                self.environment(own)
                calls = self.run_probe(
                    [self.token()]
                    + [
                        response(success(role)) if own == role else denial()
                        for role in CASES
                    ],
                    ok=True,
                )
                self.assertEqual(len(calls), 5)
                issuer = calls[0].args[0]
                self.assertEqual(issuer.full_url, URL + "&audience=sts.amazonaws.com")
                self.assertEqual(
                    issuer.get_header("Authorization"), "Bearer never-log-request"
                )
                for role, call in zip(CASES, calls[1:], strict=True):
                    req = call.args[0]
                    self.assertEqual(
                        req.full_url, "https://sts.eu-central-1.amazonaws.com/"
                    )
                    self.assertFalse(req.has_header("Authorization"))
                    data = parse_qs(req.data.decode())
                    self.assertEqual(
                        json.loads(data.pop("Policy")[0]),
                        {
                            "Version": "2012-10-17",
                            "Statement": [
                                {"Effect": "Deny", "Action": "*", "Resource": "*"}
                            ],
                        },
                    )
                    self.assertEqual(
                        data,
                        dict(
                            Action=["AssumeRoleWithWebIdentity"],
                            Version=["2011-06-15"],
                            RoleArn=[f"arn:aws:iam::{ACCOUNT}:role/{role}"],
                            RoleSessionName=["tea-check-42"],
                            WebIdentityToken=["never-log-oidc"],
                            DurationSeconds=["900"],
                        ),
                    )

    def test_reject_context_before_identity_exchange(self):
        for key in self.env:
            if key == "ACTIONS_ID_TOKEN_REQUEST_TOKEN":
                continue
            with self.subTest(key=key), patch.dict(self.env, {key: "wrong"}):
                self.assertFalse(self.run_probe([]))
        for url in (
            URL + "&audience=other",
            URL.replace("https:", "http:"),
            URL.replace(".com/", ".com.invalid/"),
            URL + "#fragment",
        ):
            with patch.dict(self.env, ACTIONS_ID_TOKEN_REQUEST_URL=url):
                self.assertFalse(self.run_probe([]))
        with self.assertRaises(ValueError):
            probe.NoRedirect().redirect_request(None, None, None, None, None, None)

    def test_no_operational_input_or_extra_field(self):
        for name, (_, inputs) in CASES.items():
            self.environment(name)
            for key in (*inputs, "extra"):
                with self.subTest(name=name, key=key):
                    self.event.write_text(
                        json.dumps({"inputs": inputs | {key: "other"}})
                    )
                    self.assertFalse(self.run_probe([]))

    def test_mismatch_and_uncertain_denials_stop_without_diagnostics(self):
        own = success("tea-prepare")
        for old in (
            "sts.amazonaws.com</Audience>",
            "repo:Antarus66",
            ACCOUNT,
            "tea-check-42",
        ):
            self.assertEqual(
                len(
                    self.run_probe([self.token(), response(own.replace(old, "other"))])
                ),
                2,
            )
        for error in (denial(), TimeoutError("never-log-network"), response("not XML")):
            self.assertEqual(len(self.run_probe([self.token(), error])), 2)
        for outcome in (
            denial(400),
            denial(code="InvalidIdentityToken"),
            response(success("tea-admission")),
            TimeoutError("never-log-network"),
        ):
            self.assertEqual(
                len(self.run_probe([self.token(), response(own), outcome])), 3
            )
