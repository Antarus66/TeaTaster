"""Loop the HTTP broker through the real issuer with isolated SDK doubles."""

from collections import Counter
from io import BytesIO, StringIO
import json
import os
import unittest
from unittest.mock import Mock, patch

import test_staff_admission as admission
from staff import broker, handler


EDGE = "2" * 64
DEPLOYMENT = "3" * 64
API = "api1234567"
DOMAIN = f"{API}.execute-api.eu-central-1.amazonaws.com"
ORIGIN = "https://tea.example.test"
PASSWORD = "synthetic-password"
ISSUE = admission.context("issue").invoked_function_arn


class Attempts(admission.Slot):
    def __init__(self):
        super().__init__()
        self.pending = {}
        self.charges = Counter()

    def get_item(self, **args):
        if "ProjectionExpression" in args:
            assert args.pop("ProjectionExpression") == "#version"
            assert args.pop("ExpressionAttributeNames") == {"#version": "revision"}
            row = super().get_item(**args)
            if row:
                return {"Item": {"revision": row["Item"]["revision"]}}
            return row
        return super().get_item(**args)

    def put_item(self, **args):
        if args["TableName"] != "attempts":
            return super().put_item(**args)
        assert args["ConditionExpression"] == "attribute_not_exists(#key)"
        item = args["Item"]
        key = item["slot"]["S"]
        if key in self.pending:
            raise ValueError("Duplicate attempt")
        self.pending[key] = item

    def delete_item(self, *, TableName, Key, ReturnValues):
        assert TableName == "attempts" and ReturnValues == "ALL_OLD"
        row = self.pending.pop(Key["slot"]["S"], None)
        return {"Attributes": row} if row else {}

    def update_item(self, **args):
        assert args["TableName"] == "attempts"
        key = args["Key"]["slot"]["S"]
        values = args["ExpressionAttributeValues"]
        assert (
            args["ConditionExpression"]
            == "attribute_not_exists(#count) OR #count < :limit"
        )
        assert values[":limit"] == {"N": "5"} and values[":one"] == {"N": "1"}
        if self.charges[key] >= 5:
            raise ValueError("Quota exceeded")
        self.charges[key] += 1


def request(path):
    return {
        "version": "2.0",
        "routeKey": "POST " + path,
        "rawPath": path,
        "rawQueryString": "",
        "requestContext": {
            "stage": "$default",
            "domainName": DOMAIN,
            "apiId": API,
            "http": {"path": path, "method": "POST"},
        },
        "isBase64Encoded": False,
        "headers": {
            "origin": ORIGIN,
            "host": DOMAIN,
            "content-type": "application/json",
            "sec-fetch-site": "same-origin",
            "x-tea-staff-origin": EDGE,
            "x-tea-deployment": DEPLOYMENT,
            "x-tea-csrf": "begin",
        },
        "body": "{}",
    }


class BrokerChecks(unittest.TestCase):
    def setUp(self):
        self.staff = admission.Admission()
        self.staff.setUp()
        self.addCleanup(self.staff.doCleanups)
        self.store = Attempts()
        self.idp = self.staff.idp
        self.idp.admin_initiate_auth.return_value = {
            "ChallengeName": "SOFTWARE_TOKEN_MFA",
            "Session": admission.CHALLENGE["session"],
        }
        self.functions = Mock()
        self.functions.invoke.side_effect = self.invoke
        clients = {
            "cognito-idp": self.idp,
            "dynamodb": self.store,
            "lambda": self.functions,
        }
        self.enterContext(patch.object(handler, "_client", clients.__getitem__))
        self.enterContext(
            patch.dict(
                os.environ,
                STAFF_ORIGIN=ORIGIN,
                STAFF_API_ID=API,
                STAFF_ORIGIN_KEY_SHA256=handler._digest(EDGE),
                STAFF_DEPLOYMENT=DEPLOYMENT,
                STAFF_ATTEMPTS="attempts",
                STAFF_ISSUE_ARN=ISSUE,
            )
        )

    def invoke(self, *, FunctionName, InvocationType, Payload):
        self.assertEqual((FunctionName, InvocationType), (ISSUE, "RequestResponse"))
        event = json.loads(Payload)
        self.assertEqual(set(event), {"session", "code", "revision"})
        result = handler.issue(event, admission.context("issue"))
        return dict(
            StatusCode=200,
            ExecutedVersion="7",
            Payload=BytesIO(json.dumps(result).encode()),
        )

    def call(self, event, status=403):
        result = broker.entry(event, admission.context("broker"))
        self.assertEqual(result["statusCode"], status)
        self.assertEqual(result["body"], "")
        self.assertEqual(result["headers"]["cache-control"], "private, no-store")
        self.assertFalse(any(k.startswith("access-control") for k in result["headers"]))
        if status != 204:
            self.assertEqual(result["cookies"], [])
            self.assertNotIn("x-tea-csrf", result["headers"])
        return result

    def begin(self):
        start = self.call(request(broker.BEGIN), 204)
        (cookie,) = start["cookies"]
        self.assertRegex(
            cookie,
            r"^__Host-tea_staff_attempt=[a-f0-9]{64}; Path=/; Max-Age=120; "
            r"Secure; HttpOnly; SameSite=Strict$",
        )
        proof = start["headers"]["x-tea-csrf"]
        self.assertRegex(proof, "^[0-9a-f]{64}$")
        self.assertNotIn(proof, str(self.store.pending))
        self.assertNotIn(cookie.split(";")[0].split("=")[1], str(self.store.pending))
        finish = request(broker.FINISH)
        finish["cookies"] = [cookie.split(";")[0]]
        finish["headers"]["x-tea-csrf"] = proof
        finish["body"] = json.dumps(dict(password=PASSWORD, code="123456"))
        return finish

    def test_round_trip_only_the_single_enrolled_member(self):
        finish = self.begin()
        response = self.call(finish, 204)
        self.idp.admin_initiate_auth.assert_called_once_with(
            UserPoolId=admission.POOL,
            ClientId="fixture",
            AuthFlow="ADMIN_USER_PASSWORD_AUTH",
            AuthParameters={"USERNAME": "fixture-operator", "PASSWORD": PASSWORD},
        )
        self.assertEqual(self.staff.auth.call_count, 1)
        cleared, cookie = response["cookies"]
        self.assertIn("Max-Age=0;", cleared)
        self.assertRegex(
            cookie,
            r"^tea_staff=[a-f0-9]{64}; Path=/admin; Max-Age=600; "
            r"Secure; HttpOnly; SameSite=Strict$",
        )
        self.assertFalse(self.store.pending)
        self.call(finish)
        self.functions.invoke.assert_called_once()
        verify = admission.request(cookie.split(";")[0])
        self.staff.check(verify, 204)
        self.staff.revoke()
        self.staff.check(verify)

    def test_wrong_origin_route_or_transport_cannot_allocate_attempts(self):
        start = request(broker.BEGIN)
        for headers in (
            {"origin": ORIGIN + ".other"},
            {"origin": "http://tea.example.test"},
            {"sec-fetch-site": "same-site"},
            {"x-tea-csrf": "wrong"},
            {"host": "another.example.test"},
            {"x-tea-staff-origin": "5" * 64},
            {"x-tea-deployment": "d" * 64},
            {"content-type": "text/plain"},
            {"content-encoding": "gzip"},
        ):
            self.call(start | {"headers": start["headers"] | headers})
        for change in (
            {"version": "1.0"},
            {"body": "null"},
            {"body": "a" * 4097},
            {"isBase64Encoded": True},
            {"routeKey": "GET /staff-access/begin"},
            {"rawQueryString": "unexpected"},
            {"rawPath": "/staff-access/begin/"},
            {"cookies": ["sessionid=unexpected"]},
        ):
            self.call(start | change)
        for change in (
            {"stage": "test"},
            {"apiId": "wrong"},
            {"domainName": "wrong"},
            {"http": {"method": "GET", "path": broker.BEGIN}},
        ):
            self.call(start | {"requestContext": start["requestContext"] | change})
        self.assertFalse(self.store.charges)
        self.idp.admin_initiate_auth.assert_not_called()

    def test_wrong_browser_or_proof_and_expired_attempts(self):
        first, second = self.begin(), self.begin()
        self.call(first | {"cookies": []})
        self.call(first | {"cookies": first["cookies"] * 2})
        self.call(first | {"cookies": second["cookies"]})
        self.call(second)
        self.staff.clock.return_value += broker.WINDOW
        self.call(first)
        self.idp.admin_initiate_auth.assert_not_called()

    def test_reject_duplicate_keys_extra_username_or_unsupported_factor(self):
        for body in (
            '{"password":"1","password":"2","code":"123456"}',
            '{"username":"other","password":"x","code":"123456"}',
            '{"password":"x","code":"12345"}',
            '{"password":"","code":"123456"}',
        ):
            finish = self.begin()
            self.call(finish | {"body": body})
            self.call(finish)
        self.idp.admin_initiate_auth.assert_not_called()
        self.idp.admin_initiate_auth.return_value["ChallengeName"] = "SMS_MFA"
        self.call(self.begin())
        self.functions.invoke.assert_not_called()

    def test_revocation_invalidates_pending_and_inflight_attempts(self):
        pending = self.begin()
        self.staff.revoke()
        self.call(pending)
        self.idp.admin_initiate_auth.assert_not_called()

        def during_password(**kwargs):
            self.staff.revoke()
            return self.idp.admin_initiate_auth.return_value

        self.idp.admin_initiate_auth.side_effect = during_password
        self.call(self.begin())
        self.functions.invoke.assert_called_once()
        self.staff.auth.assert_not_called()
        self.assertNotIn("digest", self.store.item)

    def test_rate_limit_and_window_reset(self):
        for _ in range(5):
            self.begin()
        self.call(request(broker.BEGIN))
        self.staff.clock.return_value += 60
        self.begin()
        self.assertEqual(len(self.store.pending), 6)

    def test_finish_quota_applies_across_begin_windows(self):
        requests = [self.begin() for _ in range(5)]
        self.staff.clock.return_value += 60
        requests.append(self.begin())
        self.idp.admin_initiate_auth.side_effect = ValueError("Invalid password")
        for attempt in requests:
            self.call(attempt)
        self.assertEqual(self.idp.admin_initiate_auth.call_count, 5)
        self.assertFalse(self.store.pending)
        self.functions.invoke.assert_not_called()

    def test_deployment_change_rejects_pending_attempt(self):
        finish = self.begin()
        finish["headers"]["x-tea-deployment"] = "9" * 64
        with patch.dict(os.environ, STAFF_DEPLOYMENT="9" * 64):
            self.call(finish)
        self.idp.admin_initiate_auth.assert_not_called()

    def test_second_attempt_does_not_replace_an_intervening_session(self):
        first, second = self.begin(), self.begin()
        self.call(first, 204)
        self.call(second)
        self.functions.invoke.assert_called_once()

    def test_bad_issuer_pin_is_rejected_before_password(self):
        for target in (
            ISSUE.replace("issue", "verify"),
            ISSUE[:-1] + "$LATEST",
            ISSUE.replace(admission.ACCOUNT, "987654321098"),
        ):
            with patch.dict(os.environ, STAFF_ISSUE_ARN=target):
                self.call(self.begin())
        self.idp.admin_initiate_auth.assert_not_called()

    def test_bad_response_version_cookie_or_error(self):
        self.functions.invoke.side_effect = None
        fake = (
            f"tea_staff={'c' * 64}; Path=/admin; Max-Age=600; "
            "Secure; HttpOnly; SameSite=Strict"
        )
        for change, cookie in (
            ({"ExecutedVersion": "8"}, fake),
            ({"FunctionError": "Unhandled"}, fake),
            ({}, fake + "; Domain=example.test"),
            ({}, fake + "\r\nX-Injected: yes"),
            ({}, fake.replace("/admin", "/")),
        ):
            self.functions.invoke.return_value = (
                dict(
                    StatusCode=200,
                    ExecutedVersion="7",
                    Payload=BytesIO(json.dumps({"set_cookie": cookie}).encode()),
                )
                | change
            )
            self.call(self.begin())

    def test_factor_rejection_outage_and_no_diagnostics(self):
        output = StringIO()
        with patch("sys.stdout", output), patch("sys.stderr", output):
            self.staff.auth.side_effect = RuntimeError(PASSWORD)
            attempt = self.begin()
            self.call(attempt)
            self.call(attempt)
            self.functions.invoke.assert_called_once()
            self.idp.admin_initiate_auth.side_effect = TimeoutError(PASSWORD)
            self.call(self.begin())
            self.staff.members.return_value = {"Users": []}
            self.call(self.begin())
            self.assertEqual(self.idp.admin_initiate_auth.call_count, 2)
        self.assertEqual(output.getvalue(), "")
        self.assertNotIn(PASSWORD, str(self.store.pending))
        self.assertIsNone(self.store.item)
