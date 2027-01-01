"""Independent edge checks with in-memory KVS, release evidence and HTTP responses."""

from base64 import b64encode
from copy import deepcopy
from hashlib import sha256
from http.client import HTTPResponse
from io import BytesIO
import json
import ssl
import sys
import unittest
from unittest.mock import Mock, call, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from provider import edge_jobs
from release import digest
from test_auth_probe import GUEST, MEDIA, NOW

ACCOUNT = "123456789012"
HOST = "www.teawheel.com"
ARN = f"arn:aws:cloudfront::{ACCOUNT}:key-value-store/store-id"
BUCKET = "tea-evidence"
DEPLOYMENT = "d" * 64
IDENTITY = dict(
    project="tea",
    host=HOST,
    deployment=DEPLOYMENT,
    configuration="e" * 64,
    revision="a" * 40,
    service_version=7,
)
CANDIDATE = digest(IDENTITY)
CLOSED = dict(version=1, mode="closed", host=HOST, deployment=DEPLOYMENT)
OPENING = CLOSED | dict(mode="opening", expires=NOW + 120)
DENIED = (
    "Cache-Control: private, no-store",
    "X-Robots-Tag: noindex",
    "Referrer-Policy: no-referrer",
)
HTML = b'<html><script id="__NEXT_DATA__" type="application/json">{"page":"/","buildId":"abc"}</script></html>'
SESSION = (
    "Cache-Control: private, no-store",
    "Set-Cookie: csrftoken=synthetic; Path=/; Secure; SameSite=Lax",
)
DELETE_SESSION = (
    'Set-Cookie: sessionid=""; expires=Thu, 01 Jan 1970 00:00:00 GMT; '
    "Max-Age=0; Path=/; SameSite=Lax"
)


def response(status=503, media="application/json", body=b"", headers=DENIED):
    sock = Mock()
    prefix = "\r\n".join(
        [f"HTTP/1.1 {status} test", f"Content-Type: {media}", *headers]
    )
    sock.makefile.return_value = BytesIO(prefix.encode() + b"\r\n\r\n" + body)
    reply = HTTPResponse(sock)
    reply.begin()
    return reply


def page(body=HTML):
    return response(200, "text/html; charset=utf-8", body, ())


def session(data=GUEST, headers=SESSION):
    return response(200, MEDIA, json.dumps(data).encode(), headers)


def receipt(identity=IDENTITY, operation="publish", **changes):
    raw = json.dumps(dict(identity=identity, operation=operation)).encode()
    return (
        dict(
            Body=BytesIO(raw),
            VersionId="v1",
            ETag='"e"',
            ServerSideEncryption="AES256",
            ContentLength=len(raw),
            ChecksumSHA256=b64encode(sha256(raw).digest()).decode(),
        )
        | changes
    )


class EdgeJobs(unittest.TestCase):
    def setUp(self):
        self.now = self.enterContext(patch.object(edge_jobs, "time", Mock()))
        self.now.time.return_value = NOW
        self.connect = self.enterContext(patch.object(edge_jobs, "HTTPSConnection"))
        self.kvs = Mock(spec=["describe_key_value_store", "get_key"])
        self.s3 = Mock(spec=["get_object"])
        self.clients = {"cloudfront-keyvaluestore": self.kvs, "s3": self.s3}
        self.record = dict(
            service="tea",
            revision=IDENTITY["revision"],
            configuration=IDENTITY["configuration"],
            data=dict(host=HOST, edge=ARN),
        )
        self.meta = dict(KvsARN=ARN, ETag="v1", Status="READY", ItemCount=1)
        self.kvs.describe_key_value_store.return_value = self.meta
        self.s3.get_object.side_effect = lambda **kw: receipt()

    def run_job(self, *responses, smoke=False, states=None, key=None):
        data = self.record["data"].copy()
        operation = "smoke" if smoke else "fenced"
        if smoke:
            data["bucket"] = BUCKET
        self.connect.return_value.getresponse.side_effect = responses
        gate = OPENING if smoke else CLOSED
        self.kvs.get_key.side_effect = [
            dict(
                Key="admission",
                Value=json.dumps(item) if isinstance(item, dict) else item,
            )
            for item in (states or [gate, gate])
        ]
        arg = key or (CANDIDATE if smoke else DEPLOYMENT)
        return getattr(edge_jobs, operation)(
            self.record | dict(operation=operation, data=data),
            [arg],
            self.clients.__getitem__,
            ACCOUNT,
        )

    def test_confirm_closure_for_the_previous_deployment(self):
        old = "c" * 64
        gate = CLOSED | dict(deployment=old)
        self.assertIs(self.run_job(response(), states=[gate, gate], key=old), True)
        self.s3.get_object.assert_not_called()
        self.assertEqual(
            self.kvs.describe_key_value_store.call_args_list, [call(KvsARN=ARN)] * 4
        )
        self.assertEqual(
            self.kvs.get_key.call_args_list, [call(KvsARN=ARN, Key="admission")] * 2
        )

    def test_only_canonical_anonymous_web_and_vendor_session_requests(self):
        self.assertIs(self.run_job(page(), session(), smoke=True), True)
        self.assertEqual(
            self.s3.get_object.call_args_list,
            [
                call(
                    Bucket=BUCKET,
                    Key=f"releases/tea/candidates/{CANDIDATE}.json",
                    ExpectedBucketOwner=ACCOUNT,
                    ChecksumMode="ENABLED",
                )
            ]
            * 2,
        )
        self.assertEqual(self.connect.call_count, 2)
        for args, kwargs in self.connect.call_args_list:
            self.assertEqual(args, (HOST,))
            self.assertTrue(kwargs["context"].check_hostname)
            self.assertEqual(kwargs["context"].verify_mode, ssl.CERT_REQUIRED)
            self.assertLessEqual(kwargs["timeout"], 5)
        self.assertEqual(
            self.connect.return_value.request.call_args_list,
            [
                call("GET", "/", headers={"Accept": "text/html"}),
                call("GET", "/api/v2/session/", headers={"Accept": MEDIA}),
            ],
        )

    def test_reviewed_rollback_uses_the_same_checks(self):
        self.s3.get_object.side_effect = lambda **kw: receipt(operation="rollback")
        self.assertIs(self.run_job(page(), session(), smoke=True), True)

    def test_deny_untrusted_target_or_caller(self):
        for drift in (
            dict(host="wrong.example"),
            dict(host="teawheel.com"),
            dict(edge=ARN.replace(ACCOUNT, "987654321000")),
            dict(extra="redirect"),
        ):
            with self.subTest(drift=drift), self.assertRaises(ValueError):
                self.record["data"] = dict(host=HOST, edge=ARN) | drift
                self.run_job(response())
        self.record["data"] = dict(host=HOST, edge=ARN)
        with self.assertRaises(ValueError):
            self.run_job(page(), session(), smoke=True, key="../state")
        self.connect.assert_not_called()
        self.kvs.get_key.assert_not_called()
        self.s3.get_object.assert_not_called()

    def test_kvs_read_must_be_unambiguous_and_stable(self):
        for drift in (
            dict(mode="test"),
            dict(host="other.test"),
            dict(deployment="a" * 64),
            dict(version=True),
            dict(expires=NOW + 1),
        ):
            with self.subTest(drift=drift), self.assertRaises(ValueError):
                self.run_job(response(), states=[CLOSED, CLOSED | drift])
        with self.assertRaises(ValueError):
            self.run_job(
                response(), states=['{"mode":"open",' + json.dumps(CLOSED)[1:]]
            )
        for drift in (
            dict(Status="FAILED"),
            dict(KvsARN=ARN + "x"),
            dict(ETag=""),
            dict(ETag="v2"),
        ):
            with self.subTest(drift=drift), self.assertRaises(ValueError):
                self.kvs.describe_key_value_store.side_effect = [self.meta] * 3 + [
                    self.meta | drift
                ]
                self.run_job(response())
        self.kvs.describe_key_value_store.side_effect = [
            self.meta,
            self.meta | dict(ETag="v2"),
        ]
        with self.assertRaises(ValueError):
            self.run_job(page(), session(), smoke=True)

    def test_an_outage_redirect_or_partial_reply_does_not_prove_closure(self):
        for reply in (
            response(200),
            response(302),
            response(headers=()),
            response(body=b"outage"),
            response(headers=DENIED + ("Age: 0", "Age: 3")),
            response(headers=DENIED + ("Content-Length: 3",)),
            response(headers=DENIED + ("Location: https://other.test",)),
            response(headers=DENIED + ("Content-Type: text/html",)),
            response(headers=DENIED + ("Set-Cookie: sessionid=test",)),
        ):
            with self.assertRaises(ValueError):
                self.run_job(reply)
        with self.assertRaises(TimeoutError):
            self.run_job(TimeoutError())

    def test_require_exact_active_window_before_and_after(self):
        for drift in (
            dict(mode="open"),
            dict(expires=NOW),
            dict(expires=NOW + 121),
            dict(expires=NOW + 0.5),
            dict(testerDigest="a" * 64),
        ):
            with self.subTest(drift=drift), self.assertRaises(ValueError):
                self.run_job(page(), session(), smoke=True, states=[OPENING | drift])
        self.connect.assert_not_called()
        with self.assertRaises(ValueError):
            self.run_job(
                page(),
                session(),
                smoke=True,
                states=[OPENING, OPENING | dict(expires=NOW + 119)],
            )
        self.now.time.side_effect = [NOW, NOW + 120]
        with self.assertRaises(ValueError):
            self.run_job(page(), session(), smoke=True)

    def test_verify_candidate_integrity_scope_and_version(self):
        for change in (
            dict(operation="prepare"),
            dict(ContentLength=1),
            dict(ChecksumSHA256="bad"),
            dict(VersionId="null"),
            dict(ServerSideEncryption=None),
            dict(ETag=""),
            dict(identity=IDENTITY | dict(service_version=8)),
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                self.s3.get_object.side_effect = [receipt(**change)]
                self.run_job(page(), session(), smoke=True)
        for change in (
            dict(project="other"),
            dict(configuration="f" * 64),
            dict(revision="1" * 40),
            dict(host="other.test"),
            dict(deployment="c" * 64),
        ):
            with self.subTest(change=change), self.assertRaises(ValueError):
                identity = IDENTITY | change
                self.s3.get_object.side_effect = [receipt(identity)]
                self.run_job(page(), session(), smoke=True, key=digest(identity))
        self.connect.assert_not_called()
        self.s3.get_object.side_effect = [receipt(), receipt(VersionId="v2")]
        with self.assertRaises(ValueError):
            self.run_job(page(), session(), smoke=True)

    def test_guest_may_clear_the_empty_gateway_session(self):
        for headers in (SESSION + (DELETE_SESSION,), (DELETE_SESSION,) + SESSION):
            with self.subTest(headers=headers):
                self.assertIs(self.run_job(page(), session(headers=headers), smoke=True), True)

    def test_guest_must_never_create_a_session_or_set_an_unexpected_cookie(self):
        for headers in (
            (SESSION[0], DELETE_SESSION),
            SESSION + (DELETE_SESSION, DELETE_SESSION),
            SESSION + (SESSION[1], DELETE_SESSION),
            SESSION + ("Set-Cookie: sessionid=active; HttpOnly; Secure",),
            SESSION + (DELETE_SESSION.replace('""', '"active"'),),
            SESSION + (DELETE_SESSION.replace("Max-Age=0", "Max-Age=1"),),
            SESSION + (DELETE_SESSION.replace("sessionid", "other"),),
            SESSION + (DELETE_SESSION + "; Domain=example.test",),
            SESSION + (DELETE_SESSION + ", another=value",),
            (SESSION[0], "Set-Cookie: csrftoken=bad; Path=/", DELETE_SESSION),
        ):
            with self.subTest(headers=headers), self.assertRaises(ValueError):
                self.run_job(page(), session(headers=headers), smoke=True)

    def test_reject_redirects_wrong_app_and_bad_guest_results(self):
        for reply in (
            response(301),
            page(b"parked"),
            page(HTML.replace(b'"/"', b'"/_error"')),
            page(HTML + b"x" * (2**20)),
        ):
            with self.assertRaises(ValueError):
                self.run_job(reply, smoke=True)
        other = deepcopy(GUEST)
        other["data"]["feature_flags"]["auth_google"] = True
        for reply in (
            response(),
            session(other),
            session(GUEST | {"_actions": {}}),
            session(headers=()),
            session(headers=(SESSION[0], "Set-Cookie: csrftoken=; Secure")),
            session(headers=(SESSION[0], "Set-Cookie: csrftoken=test")),
            session(headers=(SESSION[1],)),
            session(headers=SESSION + ("Cache-Control: public",)),
            session(headers=SESSION + ("Refresh: 0",)),
            session(GUEST | {"data": GUEST["data"] | {"user": {}}}),
        ):
            with self.assertRaises(ValueError):
                self.run_job(page(), reply, smoke=True)
