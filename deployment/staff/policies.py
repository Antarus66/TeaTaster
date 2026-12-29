"""Render separate staff policy fragments locally without AWS calls."""

import re

from .handler import REGION


def _policy(*rules):
    return {"Version": "2012-10-17", "Statement": list(rules)}


def _allow(resource, *actions):
    return {"Effect": "Allow", "Action": list(actions), "Resource": resource}


def render(account, pool, table, issue_version, revoke_version, *, attempts):
    """Use one new execution role per function and separate callers."""
    if (
        not re.fullmatch("[0-9]{12}", account)
        or not re.fullmatch(REGION + "_[0-9a-zA-Z]{1,42}", pool)
        or not re.fullmatch("[-a-zA-Z0-9_.]{3,255}", table)
        or not re.fullmatch("[-a-zA-Z0-9_.]{3,255}", attempts)
        or attempts == table
        or any(type(v) is not int or v < 1 for v in (issue_version, revoke_version))
    ):
        raise ValueError("Invalid staff targets")
    pool_arn = f"arn:aws:cognito-idp:{REGION}:{account}:userpool/{pool}"
    table_arn = f"arn:aws:dynamodb:{REGION}:{account}:table/{table}"
    function = f"arn:aws:lambda:{REGION}:{account}:function:tea-staff-"
    inspect = ("cognito-idp:ListUsersInGroup", "cognito-idp:AdminGetUser")

    def slot(action, *, clear=False, revision_only=False):
        keys = {"dynamodb:LeadingKeys": ["staff"]}
        condition = {"ForAllValues:StringEquals": keys}
        condition["Null"] = {"dynamodb:LeadingKeys": "false"}
        if clear or revision_only:
            keys["dynamodb:Attributes"] = ["slot", "revision"]
            condition["Null"]["dynamodb:Attributes"] = "false"
        if clear:
            condition["StringEqualsIfExists"] = {"dynamodb:ReturnValues": "NONE"}
        if revision_only:
            condition["StringEqualsIfExists"] = {
                "dynamodb:Select": "SPECIFIC_ATTRIBUTES"
            }
        return _allow(table_arn, "dynamodb:" + action) | {"Condition": condition}

    def invoke(action, version):
        return _allow(f"{function}{action}:{version}", "lambda:InvokeFunction")

    return {
        "issue": _policy(
            _allow(pool_arn, *inspect, "cognito-idp:AdminRespondToAuthChallenge"),
            slot("GetItem"),
            slot("PutItem"),
        ),
        "verify": _policy(_allow(pool_arn, *inspect), slot("GetItem")),
        "revoke": _policy(slot("PutItem", clear=True)),
        "broker": _policy(
            _allow(pool_arn, *inspect, "cognito-idp:AdminInitiateAuth"),
            slot("GetItem", revision_only=True),
            _allow(
                f"arn:aws:dynamodb:{REGION}:{account}:table/{attempts}",
                "dynamodb:PutItem",
                "dynamodb:DeleteItem",
                "dynamodb:UpdateItem",
            ),
            invoke("issue", issue_version),
        ),
        "recovery": _policy(invoke("revoke", revoke_version)),
    }
