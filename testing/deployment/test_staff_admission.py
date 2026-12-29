"""Staff policy and Lambda contracts. All AWS calls are simulated."""

from copy import deepcopy
from io import StringIO
import os
import sys
from types import SimpleNamespace
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT

sys.path.insert(0, str(ROOT / "deployment"))
from staff import handler
from staff.policies import render


POOL = "eu-central-1_Fixture"
ACCOUNT = "123456789012"
CHALLENGE = {
    "session": "synthetic-challenge-session",
    "code": "123456",
    "revision": "empty",
}
DENIED = {"denied": True}


def context(name):
    arn = f"arn:aws:lambda:eu-central-1:{ACCOUNT}:function:tea-staff-{name}:7"
    return SimpleNamespace(invoked_function_arn=arn)


def request(cookie):
    return {
        "version": "2.0",
        "routeKey": "GET /verify",
        "rawPath": "/verify",
        "rawQueryString": "",
        "requestContext": {"http": {"method": "GET"}},
        "headers": {"x-request-id": "d" * 32},
        "cookies": [cookie],
    }


class Slot:
    """A single conditional DynamoDB slot with strong reads."""

    def __init__(self):
        self.item = None

    def get_item(self, *, TableName, Key, ConsistentRead):
        assert TableName == "test-slot" and Key == {"slot": {"S": "staff"}}
        assert ConsistentRead is True
        return {} if self.item is None else {"Item": deepcopy(self.item)}

    def put_item(self, *, TableName, Item, **opts):
        assert TableName == "test-slot" and Item["slot"] == {"S": "staff"}
        if not opts:
            assert set(Item) == {"slot", "revision"}
        elif opts["ConditionExpression"] == "attribute_not_exists(#key)":
            assert opts["ExpressionAttributeNames"] == {"#key": "slot"}
            if self.item is not None:
                raise ValueError("Conflict")
        else:
            assert opts["ConditionExpression"] == "#version = :prior"
            assert opts["ExpressionAttributeNames"] == {"#version": "revision"}
            if self.item["revision"] != opts["ExpressionAttributeValues"][":prior"]:
                raise ValueError("Conflict")
        self.item = deepcopy(Item)


class Admission(unittest.TestCase):
    def setUp(self):
        self.enterContext(
            patch.dict(
                os.environ,
                STAFF_TABLE="test-slot",
                STAFF_CLIENT="fixture",
                STAFF_POOL=POOL,
                AWS_LAMBDA_FUNCTION_VERSION="7",
            )
        )
        self.slot = Slot()
        self.idp = Mock()
        clients = {"dynamodb": self.slot, "cognito-idp": self.idp}
        self.enterContext(patch.object(handler, "_client", clients.__getitem__))
        self.clock = self.enterContext(patch.object(handler.time, "time"))
        self.clock.return_value = 1000
        self.members = self.idp.list_users_in_group
        self.status = self.idp.admin_get_user
        self.enroll("fixture-subject")
        self.auth = self.idp.admin_respond_to_auth_challenge
        self.auth.return_value = {
            "AuthenticationResult": {"AccessToken": "fixture-access-token"}
        }

    def enroll(self, subject):
        user = {"Username": "fixture-operator"}
        attrs = [{"Name": "sub", "Value": subject}]
        self.members.return_value = {"Users": [dict(user, Attributes=attrs)]}
        self.status.return_value = dict(
            user,
            UserAttributes=attrs,
            Enabled=True,
            UserStatus="CONFIRMED",
            UserMFASettingList=["SOFTWARE_TOKEN_MFA"],
        )
        self.idp.get_user.return_value = dict(user, UserAttributes=attrs)

    def challenge(self):
        version = self.slot.item["revision"]["S"] if self.slot.item else "empty"
        return CHALLENGE | {"revision": version}

    def issue(self):
        response = handler.issue(self.challenge(), context("issue"))
        self.assertEqual(set(response), {"set_cookie"})
        cookie = response["set_cookie"]
        self.assertRegex(
            cookie,
            r"^tea_staff=[0-9a-f]{64}; Path=/admin; Max-Age=600; "
            r"Secure; HttpOnly; SameSite=Strict$",
        )
        return cookie.split(";")[0]

    def check(self, event, expected=403):
        self.assertEqual(
            handler.verify(event, context("verify")),
            {
                "statusCode": expected,
                "headers": {"cache-control": "private, no-store"},
                "body": "",
            },
        )

    def revoke(self):
        self.assertEqual(
            handler.revoke({"action": "revoke"}, context("revoke")),
            {"revoked": True},
        )

    def test_issue_replace_expire_and_revoke(self):
        first = self.issue()
        self.assertEqual(self.members.call_count, 2)
        self.members.assert_called_with(UserPoolId=POOL, GroupName="tea-staff", Limit=2)
        self.auth.assert_called_once_with(
            UserPoolId=POOL,
            ClientId="fixture",
            ChallengeName="SOFTWARE_TOKEN_MFA",
            Session=CHALLENGE["session"],
            ChallengeResponses={
                "USERNAME": "fixture-operator",
                "SOFTWARE_TOKEN_MFA_CODE": CHALLENGE["code"],
            },
        )
        self.idp.get_user.assert_called_once_with(AccessToken="fixture-access-token")
        for value in (first.split("=")[1], "fixture-", CHALLENGE["session"]):
            self.assertNotIn(value, str(self.slot.item))
        self.check(request(first), 204)
        second = self.issue()
        self.check(request(first))
        self.clock.return_value = 1599
        self.check(request(second), 204)
        self.clock.return_value = 1600
        self.check(request(second))
        current = self.issue()
        self.revoke()
        self.check(request(current))
        self.revoke()
        self.check(request(self.issue()), 204)

    def test_issuer_rejects_claims_wrong_function_and_incomplete_challenge(self):
        for event in (
            {},
            CHALLENGE | {"member": True, "mfa": True},
            CHALLENGE | {"sub": "fixture-subject"},
            CHALLENGE | {"code": "12345"},
            CHALLENGE | {"session": ""},
            request(""),
        ):
            self.assertEqual(handler.issue(event, context("issue")), DENIED)
        self.assertEqual(handler.issue(CHALLENGE, context("verify")), DENIED)
        wrong = SimpleNamespace(
            invoked_function_arn=context("issue").invoked_function_arn[:-1] + "8"
        )
        self.assertEqual(handler.issue(CHALLENGE, wrong), DENIED)
        self.auth.assert_not_called()
        self.idp.get_user.return_value["UserAttributes"] = [
            {"Name": "sub", "Value": "unexpected"}
        ]
        self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.auth.return_value = {"ChallengeName": "MFA_SETUP"}
        self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.assertIsNone(self.slot.item)

    def test_membership_loss_or_changed_identity(self):
        cookie = self.issue()
        original = self.members.return_value
        for page in (
            {"Users": []},
            {"Users": original["Users"] * 2},
            original | {"NextToken": "more"},
        ):
            self.members.return_value = page
            self.check(request(cookie))
            self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.members.return_value = original
        status = self.status.return_value
        for change in (
            {"Enabled": False},
            {"UserStatus": "RESET_REQUIRED"},
            {"UserMFASettingList": []},
            {"UserMFASettingList": ["SMS_MFA"]},
            {"UserAttributes": [{"Name": "sub", "Value": "replaced"}]},
        ):
            self.status.return_value = status | change
            self.check(request(cookie))
            self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.enroll("new-subject")
        self.check(request(cookie))

    def test_membership_revoked_during_mfa(self):
        self.members.side_effect = [self.members.return_value, {"Users": []}]
        self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.idp.get_user.assert_called_once()
        self.assertIsNone(self.slot.item)

    def test_bad_verify_inputs(self):
        cookie = self.issue()
        event = request(cookie)
        for change in (
            {"cookies": []},
            {"cookies": ["tea_staff=verified"]},
            {"cookies": [cookie, cookie]},
            {"cookies": ["tea_staff=" + "a" * 64]},
            {"headers": {}},
            {"rawPath": "/issue"},
            {"rawQueryString": "token=test"},
            {"routeKey": "POST /verify"},
            {"body": "unexpected"},
        ):
            self.check(event | change)
        self.assertEqual(self.members.call_count, 2)
        self.assertFalse(handler.revoke({}, context("revoke"))["revoked"])
        self.assertFalse(
            handler.revoke({"action": "revoke"}, context("verify"))["revoked"]
        )
        self.check(event, 204)

    def test_revocation_wins_during_issue_or_verification(self):
        def revoke_during_read(**kwargs):
            self.revoke()
            return self.idp.get_user.return_value

        self.idp.get_user.side_effect = revoke_during_read
        self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.idp.get_user.side_effect = None
        cookie = self.issue()
        self.idp.get_user.side_effect = revoke_during_read
        self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
        self.check(request(cookie))
        self.idp.get_user.side_effect = None
        cookie = self.issue()

        def revoke_during_verification(**kwargs):
            self.revoke()
            return self.status.return_value

        self.status.side_effect = revoke_during_verification
        self.check(request(cookie))

    def test_failed_calls_are_silent_and_deny_access(self):
        cookie = self.issue()
        output = StringIO()
        failure = RuntimeError(cookie)
        with patch("sys.stdout", output), patch("sys.stderr", output):
            self.auth.side_effect = failure
            self.assertEqual(handler.issue(self.challenge(), context("issue")), DENIED)
            self.members.side_effect = failure
            self.check(request(cookie))
            self.slot.get_item = Mock(side_effect=failure)
            self.check(request(cookie))
            self.slot.put_item = Mock(side_effect=failure)
            self.assertFalse(
                handler.revoke({"action": "revoke"}, context("revoke"))["revoked"]
            )
        self.assertEqual(output.getvalue(), "")


class Policy(unittest.TestCase):
    def test_exact_and_independent_grants(self):
        roles = render(ACCOUNT, POOL, "test-slot", 17, 91, attempts="test-attempts")
        actions = {
            key: {action for s in role["Statement"] for action in s["Action"]}
            for key, role in roles.items()
        }
        observe = {"cognito-idp:ListUsersInGroup", "cognito-idp:AdminGetUser"}
        self.assertEqual(actions["verify"], observe | {"dynamodb:GetItem"})
        self.assertEqual(
            actions["issue"],
            actions["verify"]
            | {"cognito-idp:AdminRespondToAuthChallenge", "dynamodb:PutItem"},
        )
        self.assertEqual(actions["revoke"], {"dynamodb:PutItem"})
        self.assertEqual(
            actions["broker"],
            observe
            | {
                "cognito-idp:AdminInitiateAuth",
                "lambda:InvokeFunction",
                "dynamodb:GetItem",
                "dynamodb:UpdateItem",
                "dynamodb:DeleteItem",
                "dynamodb:PutItem",
            },
        )
        self.assertEqual(actions["recovery"], {"lambda:InvokeFunction"})
        self.assertNotIn("*", str(roles))
        rules = roles["broker"]["Statement"]
        read = rules[1]
        self.assertEqual(read["Action"], ["dynamodb:GetItem"])
        self.assertTrue(read["Resource"].endswith("/test-slot"))
        self.assertEqual(
            read["Condition"]["ForAllValues:StringEquals"],
            {
                "dynamodb:LeadingKeys": ["staff"],
                "dynamodb:Attributes": ["slot", "revision"],
            },
        )
        self.assertTrue(rules[2]["Resource"].endswith("/test-attempts"))
        with self.assertRaises(ValueError):
            render(ACCOUNT, POOL, "test-slot", 17, 91, attempts="test-slot")
        for caller, target in (("broker", "issue:17"), ("recovery", "revoke:91")):
            resource = roles[caller]["Statement"][-1]["Resource"]
            self.assertEqual(
                resource,
                f"arn:aws:lambda:eu-central-1:{ACCOUNT}:function:tea-staff-{target}",
            )
        rule = roles["revoke"]["Statement"][0]["Condition"]
        self.assertEqual(
            rule["ForAllValues:StringEquals"],
            {
                "dynamodb:LeadingKeys": ["staff"],
                "dynamodb:Attributes": ["slot", "revision"],
            },
        )
        self.assertEqual(rule["StringEqualsIfExists"]["dynamodb:ReturnValues"], "NONE")
        for table, version in (("test-slot", True), ("test-slot", 0), ("*", 1)):
            with self.assertRaises(ValueError):
                render(ACCOUNT, POOL, table, version, 91, attempts="test-attempts")
