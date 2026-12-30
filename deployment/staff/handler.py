"""Independent staff admission. Install each entry point separately."""

import hashlib
import hmac
import os
import re
import secrets
import time

REGION = "eu-central-1"
LIFETIME = 600
KEY = {"slot": {"S": "staff"}}


def _client(service):
    import boto3
    from botocore.config import Config

    if os.environ["AWS_REGION"] != REGION:
        raise ValueError("Invalid staff region")
    return boto3.client(
        service,
        region_name=REGION,
        config=Config(
            connect_timeout=1,
            read_timeout=12 if service == "lambda" else 2,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        ),
    )


def _require_version(context, operation):
    arn = context.invoked_function_arn
    if (
        not re.fullmatch(
            rf"arn:aws:lambda:{REGION}:[0-9]{{12}}:function:tea-staff-{operation}:"
            r"[1-9][0-9]*",
            arn,
        )
        or arn.split(":")[-1] != os.environ["AWS_LAMBDA_FUNCTION_VERSION"]
    ):
        raise ValueError("Invalid staff function")


def _subject(attributes):
    (subject,) = [a["Value"] for a in attributes if a["Name"] == "sub"]
    if not isinstance(subject, str) or not subject:
        raise ValueError("Missing subject")
    return subject


def _member(provider, pool):
    # Fail closed on ambiguous membership, including incomplete lists.
    page = provider.list_users_in_group(UserPoolId=pool, GroupName="tea-staff", Limit=2)
    (member,) = page["Users"]
    if page.get("NextToken") or not member["Username"]:
        raise ValueError("Incomplete membership")
    user = provider.admin_get_user(UserPoolId=pool, Username=member["Username"])
    subject = _subject(user["UserAttributes"])
    if (
        user["Username"] != member["Username"]
        or subject != _subject(member["Attributes"])
        or user["Enabled"] is not True
        or user["UserStatus"] != "CONFIRMED"
        or user["UserMFASettingList"] != ["SOFTWARE_TOKEN_MFA"]
    ):
        raise ValueError("Staff unavailable")
    return user["Username"], subject


def _read(store):
    row = store.get_item(
        TableName=os.environ["STAFF_TABLE"], Key=KEY, ConsistentRead=True
    )
    return row.get("Item")


def revision(previous):
    if previous is None:
        return "empty"
    version = previous["revision"]["S"]
    if not re.fullmatch("[0-9a-f]{32}", version):
        raise ValueError("Invalid staff revision")
    return version


def _digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def _binding(token, subject):
    return hmac.digest(token.encode(), subject.encode(), "sha256").hex()


def _start(store, previous, subject):
    token = secrets.token_hex(32)
    expires = int(time.time()) + LIFETIME
    # A concurrent revocation or another issuer wins over an old read.
    condition = {
        "ConditionExpression": "attribute_not_exists(#key)",
        "ExpressionAttributeNames": {"#key": "slot"},
    }
    if previous is not None:
        condition = {
            "ConditionExpression": "#version = :prior",
            "ExpressionAttributeNames": {"#version": "revision"},
            "ExpressionAttributeValues": {":prior": previous["revision"]},
        }
    store.put_item(
        TableName=os.environ["STAFF_TABLE"],
        Item={
            **KEY,
            "revision": {"S": secrets.token_hex(16)},
            "expires": {"N": str(expires)},
            "digest": {"S": _digest(token)},
            "binding": {"S": _binding(token, subject)},
        },
        **condition,
    )
    return {
        "set_cookie": (
            f"tea_staff={token}; Path=/admin; Max-Age={LIFETIME}; "
            "Secure; HttpOnly; SameSite=Strict"
        )
    }


def issue(event, context):
    """Private synchronous invocation from the challenge broker only."""
    try:
        _require_version(context, "issue")
        if (
            set(event) != {"session", "code", "revision"}
            or not re.fullmatch(r"[!-~]{20,4096}", event["session"])
            or not re.fullmatch(r"[0-9]{6}", event["code"])
        ):
            return {"denied": True}
        store = _client("dynamodb")
        previous = _read(store)
        if event["revision"] != revision(previous):
            return {"denied": True}
        pool = os.environ["STAFF_POOL"]
        provider = _client("cognito-idp")
        username, subject = _member(provider, pool)
        auth = provider.admin_respond_to_auth_challenge(
            UserPoolId=pool,
            ClientId=os.environ["STAFF_CLIENT"],
            ChallengeName="SOFTWARE_TOKEN_MFA",
            Session=event["session"],
            ChallengeResponses={
                "USERNAME": username,
                "SOFTWARE_TOKEN_MFA_CODE": event["code"],
            },
        )
        if auth.get("ChallengeName") or not auth["AuthenticationResult"]["AccessToken"]:
            return {"denied": True}
        user = provider.get_user(
            AccessToken=auth["AuthenticationResult"]["AccessToken"]
        )
        if (
            user["Username"] != username
            or _subject(user["UserAttributes"]) != subject
            or _member(provider, pool) != (username, subject)
        ):
            return {"denied": True}
        return _start(store, previous, subject)
    except Exception:
        # Never pass provider errors, challenge data or tokens to logs.
        return {"denied": True}


def revoke(event, context):
    """Private recovery operation. Overwrite even an empty slot."""
    try:
        _require_version(context, "revoke")
        if event != {"action": "revoke"}:
            return {"revoked": False}
        _client("dynamodb").put_item(
            TableName=os.environ["STAFF_TABLE"],
            Item={**KEY, "revision": {"S": secrets.token_hex(16)}},
        )
        return {"revoked": True}
    except Exception:
        return {"revoked": False}


def _valid(event):
    if (
        event["version"] != "2.0"
        or event["routeKey"] != "GET /verify"
        or event["requestContext"]["http"]["method"] != "GET"
        or event["rawPath"] != "/verify"
        or event["rawQueryString"] != ""
        or event.get("body")
        or not re.fullmatch("[0-9a-f]{32}", event["headers"]["x-request-id"])
    ):
        return False
    (cookie,) = event["cookies"]
    match = re.fullmatch("tea_staff=([0-9a-f]{64})", cookie)
    if not match:
        return False
    token = match[1]
    store = _client("dynamodb")
    row = _read(store)
    if not row or not hmac.compare_digest(row["digest"]["S"], _digest(token)):
        return False
    expires = int(row["expires"]["N"])
    now = time.time()
    if not now < expires <= now + LIFETIME:
        return False
    _, subject = _member(_client("cognito-idp"), os.environ["STAFF_POOL"])
    return (
        hmac.compare_digest(row["binding"]["S"], _binding(token, subject))
        and _read(store) == row
        and time.time() < expires
    )


def verify(event, context):
    """API Gateway HTTP API v2. Never issue cookies from this route."""
    try:
        _require_version(context, "verify")
        accepted = _valid(event)
    except Exception:
        accepted = False
    return {
        "statusCode": 204 if accepted else 403,
        "headers": {"cache-control": "private, no-store"},
        "body": "",
    }
