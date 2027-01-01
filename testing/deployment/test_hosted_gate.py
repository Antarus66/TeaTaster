"""One real admission sequence against synthetic conditional writes and TLS replies."""

from hashlib import sha256
import json
import unittest
from unittest.mock import Mock, patch

from test_auth_probe import GUEST
from test_edge_jobs import ARN, CLOSED, DEPLOYMENT, HOST, NOW, page, response, session
from hosted_gate import Gate
from provider import edge_jobs

NEW = "c" * 64
ORIGIN = "tea.test.cs.amazonlightsail.com"


def denied():
    return response(403, body=b"{}", headers=())


class HostedGate(unittest.TestCase):
    def setUp(self):
        self.rows = [CLOSED]
        self.kvs = Mock()
        self.kvs.describe_key_value_store.side_effect = lambda **kw: dict(
            KvsARN=ARN, Status="READY", ItemCount=1, ETag=self.tag
        )
        self.kvs.get_key.side_effect = lambda **kw: dict(
            Key="admission", Value=json.dumps(self.rows[-1])
        )
        self.kvs.put_key.side_effect = self.put
        self.gate = Gate(self.kvs, ARN)
        self.now = self.enterContext(patch("time.time", return_value=NOW))
        self.wait = self.enterContext(patch("time.sleep"))
        self.https = self.enterContext(patch.object(edge_jobs, "HTTPSConnection"))
        self.replies = [
            response(), response(), page(), session(), response(), denied(),
            page(), session(), denied(),
        ]
        self.https.return_value.getresponse.side_effect = lambda: self.replies.pop(0)
        self.check = Mock()
        self.private = Mock()

    @property
    def tag(self):
        return f"v{len(self.rows)}"

    def put(self, KvsARN, IfMatch, Key, Value):
        self.assertEqual((KvsARN, Key), (ARN, "admission"))
        if IfMatch != self.tag:
            raise ValueError("stale")
        self.rows.append(json.loads(Value))
        return {"ETag": self.tag}

    def admit(self):
        return self.gate.admit(
            DEPLOYMENT, NEW, "v1", ORIGIN, self.check, private_check=self.private
        )

    def test_mail_actions_required_during_private_and_public_checks(self):
        actions = dict(GUEST["_actions"])
        for name, path in (
            ("sign-in-email", "sign-in"),
            ("sign-up-email", "signup"),
            ("reset-password", "password-reset"),
        ):
            actions[name] = {
                "href": f"/api/v2/account/auth/{path}/", "input": name, "method": "POST",
                "requires": ["csrf"], "type": "application/json", "values": {},
            }
        self.replies[3] = session(GUEST | {"_actions": actions})
        self.replies[7] = session(GUEST | {"_actions": actions})
        self.assertEqual(
            self.gate.admit(DEPLOYMENT, NEW, "v1", ORIGIN, self.check, password_mode="account-mail"),
            "v5",
        )
        self.assertEqual(
            set(edge_jobs.guest_actions("login-only")), {"sign-in-email", "sign-in-github"}
        )

    def test_mail_release_closes_if_actions_missing(self):
        self.replies[5:] = [response()]
        with self.assertRaisesRegex(ValueError, "Private readiness failed"):
            self.gate.admit(DEPLOYMENT, NEW, "v1", ORIGIN, self.check, password_mode="account-mail")
        self.assertEqual(self.rows[-1]["mode"], "closed")

    def test_close_only_from_exact_open_and_wait_for_observed_denial(self):
        self.rows[0] = CLOSED | dict(mode="open")
        for deployment, etag in ((NEW, "v1"), (DEPLOYMENT, "stale"), (DEPLOYMENT, None)):
            with self.assertRaises(ValueError):
                self.gate.close(deployment, etag)
        self.kvs.put_key.assert_not_called()
        self.replies.insert(0, page())
        self.assertEqual(self.gate.close(DEPLOYMENT, "v1"), "v2")
        self.wait.assert_called_once()
        self.assertEqual(self.rows[-1], CLOSED)

    def test_even_an_identical_rewrite_invalidates_the_closure_observation(self):
        def rewrite():
            self.rows.append(CLOSED)
            return response()

        self.https.return_value.getresponse.side_effect = rewrite
        with self.assertRaises(ValueError):
            self.gate.verify("closed", DEPLOYMENT, "v1")
        self.kvs.put_key.assert_not_called()

    def test_wait_for_previous_metadata_without_replaying_writes(self):
        seen = set()

        def metadata(**kwargs):
            tag = self.tag
            if len(self.rows) > 1 and tag not in seen:
                seen.add(tag)
                tag = f"v{len(self.rows) - 1}"
            return dict(KvsARN=ARN, Status="READY", ItemCount=1, ETag=tag)

        self.kvs.describe_key_value_store.side_effect = metadata
        self.assertEqual(self.admit(), "v5")
        self.assertEqual(self.wait.call_count, 4)
        self.assertEqual(self.kvs.put_key.call_count, 4)

    def test_stale_metadata_is_bounded_and_unknown_versions_fail_immediately(self):
        for tag, retries in (("v1", 7), ("v3", 0)):
            self.wait.reset_mock()
            self.kvs.describe_key_value_store.side_effect = None
            self.kvs.describe_key_value_store.return_value = dict(
                KvsARN=ARN, Status="READY", ItemCount=1, ETag=tag
            )
            with self.assertRaises(ValueError):
                self.gate.wait_for_version("v1", "v2")
            self.assertEqual(self.wait.call_count, retries)
            self.kvs.put_key.assert_not_called()

    def test_wait_for_edge_denial_and_session_propagation(self):
        self.replies[7:7] = [response(), page()]
        self.replies[:0] = [page() for _ in range(15)]
        self.assertEqual(self.admit(), "v5")
        self.assertEqual(self.wait.call_count, 16)
        self.assertEqual(self.kvs.put_key.call_count, 4)

    def test_do_not_retry_an_application_failure(self):
        self.replies[7:] = [response(body=b"unavailable"), response()]
        with self.assertRaises(ValueError):
            self.admit()
        self.wait.assert_not_called()
        self.assertEqual(self.rows[-1]["mode"], "closed")

    def test_no_replacement_without_observed_denial(self):
        self.rows[0] = CLOSED | dict(mode="open")
        self.replies = [page() for _ in range(40)]
        with self.assertRaises(ValueError):
            self.gate.close(DEPLOYMENT, "v1")
        self.kvs.put_key.assert_called_once()

    def test_cookie_only_to_canonical_private_journey_and_public_smoke(self):
        self.assertEqual(self.admit(), "v5")
        self.assertEqual(
            [r["mode"] for r in self.rows], ["closed", "closed", "test", "opening", "open"]
        )
        self.assertTrue(all(r["deployment"] == NEW for r in self.rows[1:]))
        self.assertEqual(self.rows[2]["expires"], NOW + 120)
        self.assertEqual(self.rows[3]["expires"], NOW + 120)
        self.assertEqual(self.check.call_count, 5)
        calls = self.https.return_value.request.call_args_list
        cookies = [c.kwargs["headers"].get("Cookie") for c in calls]
        self.assertEqual([i for i, c in enumerate(cookies) if c], [2, 3])
        self.assertEqual(cookies[2], cookies[3])
        self.private.assert_called_once_with(cookies[3])
        token = cookies[3].removeprefix("__Host-tea_tester=")
        self.assertEqual(sha256(token.encode()).hexdigest(), self.rows[2]["testerDigest"])
        self.assertNotIn(token, json.dumps(self.rows))
        hosts = [c.args[0] for c in self.https.call_args_list]
        self.assertEqual(hosts, [HOST] * 5 + [ORIGIN, HOST, HOST, ORIGIN])

    def test_private_denial_never_exposes_tester_diagnostics(self):
        def reject(cookie):
            raise RuntimeError(cookie)

        self.private.side_effect = reject
        self.replies[5:] = [response()]
        with self.assertRaisesRegex(ValueError, "^Private readiness failed$"):
            self.admit()
        self.assertEqual([r["mode"] for r in self.rows[2:]], ["test", "closed"])

    def test_changed_authority_blocks_publication(self):
        self.check.side_effect = [None, None, False]
        self.replies[6:] = [response()]
        with self.assertRaises(ValueError):
            self.admit()
        self.assertEqual([r["mode"] for r in self.rows[2:]], ["test", "closed"])

    def test_origin_exposure_blocks_even_bounded_opening(self):
        self.replies[5:] = [page(), response()]
        with self.assertRaises(ValueError):
            self.admit()
        self.assertEqual([r["mode"] for r in self.rows[2:]], ["test", "closed"])

    def test_failed_public_smoke_recloses_the_observed_version(self):
        self.replies[7:] = [session({"data": {"user": {}}}), response()]
        with self.assertRaises(ValueError):
            self.admit()
        self.assertEqual([r["mode"] for r in self.rows[3:]], ["opening", "closed"])

    def test_interruption_after_permanent_write_closes_conditionally(self):
        self.check.side_effect = [None] * 4 + [KeyboardInterrupt()]
        self.replies.append(response())
        with self.assertRaises(KeyboardInterrupt):
            self.admit()
        self.assertEqual([r["mode"] for r in self.rows[4:]], ["open", "closed"])

    def test_expired_smoke_window_cannot_be_extended(self):
        def expire():
            if self.rows[-1]["mode"] == "opening":
                self.now.return_value += 120

        self.check.side_effect = expire
        self.replies.append(response())
        with self.assertRaises(ValueError):
            self.admit()
        self.assertEqual([r["mode"] for r in self.rows[3:]], ["opening", "closed"])

    def test_drift_during_smoke_never_overwrites_a_newer_deployment(self):
        def rewrite():
            if self.rows[-1]["mode"] == "opening":
                self.rows.append(CLOSED)

        self.check.side_effect = rewrite
        with self.assertRaisesRegex(ValueError, "stale"):
            self.admit()
        self.assertEqual(self.rows[-1], CLOSED)
        self.assertEqual(self.kvs.put_key.call_args.kwargs["IfMatch"], "v4")

    def test_lost_opening_response_never_reacquires_a_new_etag(self):
        def lose(**kwargs):
            result = self.put(**kwargs)
            if self.rows[-1]["mode"] == "opening":
                raise TimeoutError
            return result

        self.kvs.put_key.side_effect = lose
        with self.assertRaisesRegex(ValueError, "stale"):
            self.admit()
        self.assertEqual(self.rows[-1]["mode"], "opening")
        self.assertEqual(self.rows[-1]["expires"], NOW + 120)
        self.assertEqual(self.kvs.put_key.call_args.kwargs["IfMatch"], "v3")
