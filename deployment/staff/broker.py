"""Same-origin, single-use operator challenge broker for HTTP API v2."""

import hmac
import json
import os
import re
import secrets
import time

from . import handler

ATTEMPT = "__Host-tea_staff_attempt"
WINDOW = 120
LIMIT = 5
HEX = "[0-9a-f]{64}"
BEGIN = "/staff-access/begin"
FINISH = "/staff-access/finish"


def _require(ok):
    if not ok:
        raise ValueError("Staff entry denied")


def _object(items):
    result = dict(items)
    _require(len(result) == len(items))
    return result


def _response(status, cookies=(), proof=None):
    headers = {
        "cache-control": "private, no-store",
        "referrer-policy": "no-referrer",
        "x-content-type-options": "nosniff",
    }
    if proof:
        headers["x-tea-csrf"] = proof
    return {
        "statusCode": status,
        "headers": headers,
        "cookies": list(cookies),
        "body": "",
    }


def _browser_cookie(value, lifetime):
    return (
        f"{ATTEMPT}={value}; Path=/; Max-Age={lifetime}; "
        "Secure; HttpOnly; SameSite=Strict"
    )


def _validate(event):
    path = event["rawPath"]
    request = event["requestContext"]
    headers = event["headers"]
    api = os.environ["STAFF_API_ID"]
    host = f"{api}.execute-api.{handler.REGION}.amazonaws.com"
    origin = os.environ["STAFF_ORIGIN"]
    _require(
        path in (BEGIN, FINISH)
        and event["version"] == "2.0"
        and event["routeKey"] == "POST " + path
        and request["http"]["method"] == "POST"
        and request["http"]["path"] == path
        and request["stage"] == "$default"
        and request["apiId"] == api
        and request["domainName"] == headers["host"] == host
        and event["rawQueryString"] == ""
        and event["isBase64Encoded"] is False
        and len(event["body"].encode()) <= 4096
        and headers["content-type"] == "application/json"
        and "content-encoding" not in headers
        and headers["sec-fetch-site"] == "same-origin"
        and re.fullmatch(
            r"https://(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?[.])+[a-z]{2,63}",
            origin,
        )
        and headers["origin"] == origin
        and re.fullmatch(HEX, headers["x-tea-deployment"])
        and headers["x-tea-deployment"] == os.environ["STAFF_DEPLOYMENT"]
        and re.fullmatch(HEX, headers["x-tea-staff-origin"])
        and hmac.compare_digest(
            handler._digest(headers["x-tea-staff-origin"]),
            os.environ["STAFF_ORIGIN_KEY_SHA256"],
        )
    )
    cookies = event.get("cookies", [])
    _require(isinstance(cookies, list) and len(cookies) <= 1)
    token = ""
    if cookies:
        token = re.fullmatch(ATTEMPT + "=(" + HEX + ")", cookies[0])[1]
    proof = headers["x-tea-csrf"]
    if path == BEGIN:
        _require(proof == "begin" and event["body"] == "{}")
    else:
        _require(token and re.fullmatch(HEX, proof))
    return path, token, proof


def _revision(store):
    response = store.get_item(
        TableName=os.environ["STAFF_TABLE"],
        Key=handler.KEY,
        ProjectionExpression="#version",
        ExpressionAttributeNames={"#version": "revision"},
        ConsistentRead=True,
    )
    return handler.revision(response.get("Item"))


def _charge(store, phase, now):
    # Atomic limit for one operator across concurrent broker instances.
    store.update_item(
        TableName=os.environ["STAFF_ATTEMPTS"],
        Key={"slot": {"S": f"{phase}:{now // 60}"}},
        UpdateExpression="SET #ttl = :end ADD #count :one",
        ConditionExpression="attribute_not_exists(#count) OR #count < :limit",
        ExpressionAttributeNames={"#ttl": "expires", "#count": "count"},
        ExpressionAttributeValues={
            ":end": {"N": str(now + WINDOW)},
            ":one": {"N": "1"},
            ":limit": {"N": str(LIMIT)},
        },
    )


def _key(token):
    # A previous origin or deployment cannot finish this attempt.
    names = ("STAFF_ORIGIN", "STAFF_API_ID", "STAFF_DEPLOYMENT", "STAFF_ISSUE_ARN")
    scope = [os.environ[name] for name in names]
    return {"S": handler._binding(token, json.dumps(scope))}


def _begin(store, now):
    _charge(store, "begin", now)
    token, proof = secrets.token_hex(32), secrets.token_hex(32)
    store.put_item(
        TableName=os.environ["STAFF_ATTEMPTS"],
        Item={
            "slot": _key(token),
            "proof": {"S": handler._digest(proof)},
            "revision": {"S": _revision(store)},
            "expires": {"N": str(now + WINDOW)},
        },
        ConditionExpression="attribute_not_exists(#key)",
        ExpressionAttributeNames={"#key": "slot"},
    )
    return _response(204, [_browser_cookie(token, WINDOW)], proof)


def _consume(store, token, proof):
    # Only the first deleter can receive the previous item.
    row = store.delete_item(
        TableName=os.environ["STAFF_ATTEMPTS"],
        Key={"slot": _key(token)},
        ReturnValues="ALL_OLD",
    )["Attributes"]
    now = int(time.time())
    expires = int(row["expires"]["N"])
    _require(
        now < expires <= now + WINDOW
        and hmac.compare_digest(row["proof"]["S"], handler._digest(proof))
        and row["revision"]["S"] == _revision(store)
    )
    _charge(store, "finish", now)
    return row["revision"]["S"], expires


def _challenge(password):
    provider = handler._client("cognito-idp")
    pool = os.environ["STAFF_POOL"]
    username, _ = handler._member(provider, pool)
    result = provider.admin_initiate_auth(
        AuthFlow="ADMIN_USER_PASSWORD_AUTH",
        ClientId=os.environ["STAFF_CLIENT"],
        UserPoolId=pool,
        AuthParameters={"USERNAME": username, "PASSWORD": password},
    )
    _require(
        result["ChallengeName"] == "SOFTWARE_TOKEN_MFA"
        and "AuthenticationResult" not in result
        and re.fullmatch(r"[!-~]{20,4096}", result["Session"])
    )
    return result["Session"]


def _finish(body, context, revision, expires):
    fields = json.loads(body, object_pairs_hook=_object)
    _require(
        set(fields) == {"password", "code"}
        and re.fullmatch(r"[^\s]{1,256}", fields["password"])
        and re.fullmatch("[0-9]{6}", fields["code"])
    )
    account = context.invoked_function_arn.split(":")[4]
    target = os.environ["STAFF_ISSUE_ARN"]
    _require(
        re.fullmatch(
            f"arn:aws:lambda:{handler.REGION}:{account}:function:"
            r"tea-staff-issue:[1-9][0-9]*",
            target,
        )
    )
    session = _challenge(fields["password"])
    _require(time.time() < expires)
    result = handler._client("lambda").invoke(
        FunctionName=target,
        InvocationType="RequestResponse",
        Payload=json.dumps(
            dict(session=session, code=fields["code"], revision=revision)
        ).encode(),
    )
    with result["Payload"] as stream:
        _require(
            result["StatusCode"] == 200
            and "FunctionError" not in result
            and result["ExecutedVersion"] == target.split(":")[-1]
        )
        raw = stream.read(1025)
    _require(len(raw) <= 1024 and time.time() < expires)
    reply = json.loads(raw, object_pairs_hook=_object)
    _require(
        set(reply) == {"set_cookie"}
        and re.fullmatch(
            f"tea_staff={HEX}; Path=/admin; Max-Age={handler.LIFETIME}; "
            "Secure; HttpOnly; SameSite=Strict",
            reply["set_cookie"],
        )
    )
    return _response(204, [_browser_cookie("", 0), reply["set_cookie"]])


def entry(event, context):
    """Fail closed without returning or logging challenge information."""
    try:
        handler._require_version(context, "broker")
        path, token, proof = _validate(event)
        store = handler._client("dynamodb")
        if path == BEGIN:
            return _begin(store, int(time.time()))
        revision, expires = _consume(store, token, proof)
        return _finish(event["body"], context, revision, expires)
    except Exception:
        return _response(403)
