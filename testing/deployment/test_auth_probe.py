"""Private sign-in probe tests. No network, Playwright or provider credentials."""

from contextlib import redirect_stderr, redirect_stdout
from copy import deepcopy
from hashlib import sha256
from io import StringIO
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from auth_probe import probe
from release import digest


ORIGIN = "https://www.teawheel.com"
SESSION = ORIGIN + "/api/v2/session/"
MEDIA = "application/vnd.tea-taster+json"
NOW = 1_800_000_000
CSRF = "example9" * 8
TESTER = "b" * 64
GUEST = {
    "data": {
        "user": None,
        "csrf": CSRF,
        "feature_flags": {
            "auth_github": True,
            "auth_facebook": False,
            "auth_google": False,
            "tasting_styles": False,
        },
    },
    "_links": {"current-wheel": {"href": "/api/v2/wheels/current/"}},
    "_actions": {
        "sign-in-github": {
            "input": "sign-in",
            "method": "POST",
            "type": "application/x-www-form-urlencoded",
            "href": "/accounts/github/login/",
            "requires": ["csrf"],
            "values": {},
        }
    },
}


def cookie(name, value):
    return dict(
        name=name,
        value=value,
        secure=True,
        domain="www.teawheel.com",
        httpOnly=name != "csrftoken",
        path="/",
        sameSite="Lax",
    )


class AuthProbeChecks(unittest.TestCase):
    def setUp(self):
        self.enterContext(patch("auth_probe.time.time", return_value=NOW))
        self.identity = dict(
            host="www.teawheel.com", deployment="d" * 64, revision="a" * 40
        )
        self.candidate = digest(self.identity)
        self.state = dict(
            host="www.teawheel.com",
            mode="test",
            deployment="d" * 64,
            testerDigest=sha256(TESTER.encode()).hexdigest(),
            version=1,
            expires=NOW + 300,
        )
        self.gate = Mock(return_value=(self.state, "etag"))
        self.context = Mock()
        self.cookies = [cookie("__Host-tea_tester", TESTER)]
        self.context.cookies.side_effect = lambda: self.cookies
        self.discovery = deepcopy(GUEST)
        self.responses = []
        self.failure = None

        def fetch(url, **options):
            response = Mock(url=url, status=404, headers={})
            if url == SESSION:
                if len(self.cookies) == 1:
                    self.cookies.append(cookie("csrftoken", "x" * 32))
                response.status = 200
                response.headers = {
                    "content-type": MEDIA,
                    "cache-control": "private, no-store",
                }
                response.body.return_value = json.dumps(self.discovery).encode()
            self.responses.append(response)
            if self.failure:
                self.failure(url, response)
            return response

        self.context.request.fetch.side_effect = fetch

    def check(self, passed):
        captured = StringIO()
        with redirect_stdout(captured), redirect_stderr(captured):
            report = probe(
                self.context,
                candidate=self.candidate,
                identity=self.identity,
                gate=self.gate,
            )
        self.assertEqual(captured.getvalue(), "")
        self.assertIs(report["passed"], passed)
        for secret in (CSRF, TESTER, "marker", "x" * 32, "/login/", "code="):
            self.assertNotIn(secret, json.dumps(report))
        for response in self.responses:
            response.dispose.assert_called_once_with()
        return report

    def test_guest_discovery_and_both_denials_use_only_canonical_requests(self):
        report = self.check(True)
        self.assertEqual(report["candidate"], self.candidate)
        self.assertEqual(report["discovery"], ["github"])
        self.assertEqual(
            report["denials"],
            {
                provider: {"login-post-denied": True, "callback-get-denied": True}
                for provider in ("facebook", "google")
            },
        )
        self.assertNotIn("no-token-exchange", json.dumps(report))
        self.assertNotIn("credentials-absent", json.dumps(report))
        calls = self.context.request.fetch.call_args_list
        self.assertEqual(len(calls), 6)
        expected = [("GET", SESSION)]
        for provider in ("facebook", "google"):
            start = ORIGIN + "/accounts/" + provider + "/login/"
            expected.extend([("POST", start), ("GET", start + "callback/")])
        expected.append(("GET", SESSION))
        self.assertEqual([(c.kwargs["method"], c.args[0]) for c in calls], expected)
        for call in calls:
            options = call.kwargs
            self.assertEqual(options["max_redirects"], 0)
            self.assertEqual(options["max_retries"], 0)
            self.assertFalse(options["ignore_https_errors"])
            self.assertNotIn("?", call.args[0])
            if options["method"] == "POST":
                self.assertEqual(
                    options["form"], {"next": "/", "csrfmiddlewaretoken": CSRF}
                )
                self.assertEqual(options["headers"]["Origin"], ORIGIN)
            else:
                self.assertNotIn("form", options)
            if call.args[0] == SESSION:
                self.assertEqual(options["headers"]["Accept"], MEDIA)
        self.assertEqual(self.gate.call_count, 2)

    def test_wrong_gate_or_candidate_never_starts(self):
        for drift in (
            dict(mode="open"),
            dict(mode="closed"),
            dict(mode="opening"),
            dict(host="other.test"),
            dict(host="teawheel.com"),
            dict(deployment="c" * 64),
            dict(expires=NOW),
            dict(expires=NOW + 901),
            dict(testerDigest="a" * 64),
        ):
            with self.subTest(drift=drift):
                self.gate.return_value = (self.state | drift, "etag")
                self.check(False)
        self.gate.return_value = (self.state, "etag")
        self.candidate = "f" * 64
        self.check(False)
        self.context.request.fetch.assert_not_called()

    def test_require_new_context_with_a_secure_private_cookie(self):
        token = self.cookies[0]
        for cookies in (
            [],
            [token, cookie("sessionid", "marker")],
            [token | {"secure": False}],
            [token | {"domain": ".teawheel.com"}],
            [token | {"domain": "teawheel.com"}],
            [token | {"domain": ".www.teawheel.com"}],
            [token | {"httpOnly": False}],
        ):
            self.cookies = cookies
            self.check(False)
        self.context.request.fetch.assert_not_called()

    def test_wrong_discovery_stops_before_form_post(self):
        for drift in ("missing", "extra", "href", "flag", "user", "csrf", "method"):
            with self.subTest(drift=drift):
                self.discovery = deepcopy(GUEST)
                current = self.discovery
                if drift == "missing":
                    current["_actions"].clear()
                elif drift == "extra":
                    current["_actions"]["sign-in-facebook"] = {}
                elif drift == "href":
                    current["_actions"]["sign-in-github"]["href"] = (
                        "https://other.example/marker"
                    )
                elif drift == "method":
                    current["_actions"]["sign-in-github"]["method"] = "GET"
                elif drift == "flag":
                    current["data"]["feature_flags"]["auth_google"] = 0
                elif drift == "user":
                    current["data"]["user"] = {"name": "marker"}
                else:
                    current["data"]["csrf"] = ""
                self.cookies = self.cookies[:1]
                self.context.request.fetch.reset_mock()
                self.check(False)
                self.assertEqual(self.context.request.fetch.call_count, 1)

    def test_discovery_must_be_private_and_set_the_csrf_cookie(self):
        for drift in ("no-cookie", "wrong-media", "cache", "destination"):
            with self.subTest(drift=drift):
                self.context.request.fetch.reset_mock()
                self.cookies = self.cookies[:1]

                def change(url, response):
                    if drift == "no-cookie":
                        self.cookies.pop()
                    elif drift == "wrong-media":
                        response.headers["content-type"] = "application/json"
                    elif drift == "cache":
                        response.headers["cache-control"] = "private"
                    else:
                        response.url = "https://other.example/marker"

                self.failure = change
                self.check(False)
                self.assertEqual(self.context.request.fetch.call_count, 1)

    def test_refuse_csrf_failure_throttle_redirect_or_wrong_callback(self):
        for endpoint in ("login/", "login/callback/"):
            for status, headers in (
                (403, {}),
                (429, {}),
                (302, {}),
                (200, {}),
                (404, {"Location": "https://other.example/?code=marker"}),
            ):
                with self.subTest(endpoint=endpoint, status=status):

                    def change(url, response):
                        if url.endswith(endpoint):
                            response.status, response.headers = status, headers

                    self.cookies = self.cookies[:1]
                    self.failure = change
                    self.check(False)

    def test_reject_session_cookie_and_gate_drift(self):
        def replace(url, response):
            if url.endswith("/login/"):
                self.cookies.append(cookie("sessionid", "marker"))

        self.failure = replace
        self.check(False)
        self.failure = None
        self.cookies = self.cookies[:1]
        self.gate.side_effect = [(self.state, "etag"), (self.state, "changed")]
        self.check(False)

    def test_exception_and_duplicate_discovery_do_not_escape(self):
        self.failure = lambda url, response: setattr(
            response.body, "return_value", b'{"data":"marker","data":null}'
        )
        self.check(False)
        self.cookies = self.cookies[:1]
        self.context.request.fetch.side_effect = RuntimeError("marker " + CSRF)
        self.check(False)
