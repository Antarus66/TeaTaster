"""Read-only observations from one edge location. Never authorize a write."""

from base64 import b64encode
from contextlib import closing
from hashlib import sha256
from html.parser import HTMLParser
from http.client import HTTPSConnection
import json
import re
import ssl
import time

from journal import unique

HOST = "www.teawheel.com"
MEDIA = "application/vnd.tea-taster+json"
LIMIT = 2**20
HEX = r"[a-f0-9]{64}"
# The gateway forwards an empty sessionid for guests. Django can expire
# that cookie. Only this empty, host-only deletion may accompany CSRF.
SESSION_DELETION = (
    'sessionid=""; expires=Thu, 01 Jan 1970 00:00:00 GMT; '
    "Max-Age=0; Path=/; SameSite=Lax"
)


def require(condition):
    if not condition:
        raise ValueError("Unverified edge observation")


def target(record, args, account, operation):
    data = record["data"]
    require(
        record["operation"] == operation
        and len(args) == 1
        and re.fullmatch(HEX, args[0])
    )
    require(
        set(data)
        == ({"host", "edge", "bucket"} if operation == "smoke" else {"host", "edge"})
    )
    require(data["host"] == HOST and re.fullmatch(r"[0-9]{12}", account))
    require(
        re.fullmatch(
            f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+", data["edge"]
        )
    )
    return data["edge"]


def gate(kvs, arn, deployment, mode, *, tester_digest=None):
    def version():
        meta = kvs.describe_key_value_store(KvsARN=arn)
        require(
            meta["KvsARN"] == arn
            and meta["Status"] == "READY"
            and meta["ItemCount"] == 1
        )
        tag = meta["ETag"]
        require(isinstance(tag, str) and tag.strip() not in ("", "*"))
        return tag

    tag = version()
    row = kvs.get_key(KvsARN=arn, Key="admission")
    require(row["Key"] == "admission" and version() == tag)
    state = json.loads(row["Value"], object_pairs_hook=unique)
    expected = dict(version=1, host=HOST, deployment=deployment, mode=mode)
    if mode == "test":
        require(isinstance(tester_digest, str) and re.fullmatch(HEX, tester_digest))
        expected["testerDigest"] = tester_digest
    if mode in ("opening", "test"):
        expiry = state["expires"]
        now = time.time()
        require(type(expiry) is int and now < expiry <= now + 120)
        expected["expires"] = expiry
    require(type(state["version"]) is int and state == expected)
    return state, tag


def candidate(s3, record, account, key):
    """Use the immutable preparation result, never a deployment ID from the caller."""
    bucket = record["data"]["bucket"]
    service = record["service"]
    require(re.fullmatch("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", bucket))
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", service))
    row = s3.get_object(
        Bucket=bucket,
        ExpectedBucketOwner=account,
        Key=f"releases/{service}/candidates/{key}.json",
        ChecksumMode="ENABLED",
    )
    with row["Body"] as stream:
        raw = stream.read(LIMIT + 1)
    version = row["VersionId"]
    require(isinstance(version, str) and version not in ("", "null") and row["ETag"])
    require(
        row["ServerSideEncryption"] == "AES256"
        and 0 < len(raw) == row["ContentLength"] <= LIMIT
    )
    require(row["ChecksumSHA256"] == b64encode(sha256(raw).digest()).decode())
    entry = json.loads(raw, object_pairs_hook=unique)
    require(entry["operation"] in ("publish", "rollback"))
    identity = entry["identity"]
    canonical = json.dumps(
        identity, sort_keys=True, separators=(",", ":"), allow_nan=False
    )
    require(sha256(canonical.encode()).hexdigest() == key)
    require(identity["project"] == service and identity["host"] == HOST)
    require(
        all(identity[name] == record[name] for name in ("revision", "configuration"))
    )
    require(re.fullmatch(HEX, identity["deployment"]))
    return identity["deployment"], version, row["ETag"]


class PendingPropagation(ValueError):
    """The canonical homepage still has the previous access status."""


def get(path, status, media, limit, *, cookie=None, host=HOST):
    # A new direct TLS connection per request. No redirect handler, cookie jar,
    # environment proxy, caller headers, query strings or origin credentials.
    request = {"Accept": media}
    if cookie is not None:
        require(host == HOST and re.fullmatch("__Host-tea_tester=" + HEX, cookie))
        request["Cookie"] = cookie
    context = ssl.create_default_context()
    with closing(HTTPSConnection(host, timeout=3, context=context)) as conn:
        conn.request("GET", path, headers=request)
        with conn.getresponse() as reply:
            if path == "/" and {status, reply.status} == {200, 503}:
                raise PendingPropagation("Unexpected homepage access")
            headers = reply.headers
            if (
                path == "/api/v2/session/"
                and status == 200 and reply.status == 503
                and headers.get_all("cache-control") == ["private, no-store"]
                and headers.get_all("referrer-policy") == ["no-referrer"]
                and headers.get_all("x-robots-tag") == ["noindex"]
                and headers.get_all("content-type") == ["application/json"]
                and not any(k in headers for k in ("set-cookie", "location", "refresh"))
                and not reply.read(1)
            ):
                raise PendingPropagation("Session still closed at the edge")
            require(
                reply.status == status
                and "location" not in headers
                and "refresh" not in headers
            )
            require(
                headers.get_all("Age", []) in ([], ["0"])
                and "content-encoding" not in headers
            )
            require(
                len(headers.get_all("content-type", [])) == 1
                and headers["content-type"].split(";")[0].strip() == media
            )
            body = reply.read(limit + 1)
            require(len(body) <= limit)
            if "content-length" in headers:
                require(headers.get_all("content-length") == [str(len(body))])
            return headers, body


def fenced(record, args, client, account):
    """Observe denial for the current gate, including the previous deployment."""
    arn = target(record, args, account, "fenced")
    kvs = client("cloudfront-keyvaluestore")
    before = gate(kvs, arn, args[0], "closed")
    observe_denial()
    require(gate(kvs, arn, args[0], "closed") == before)
    return True


def observe_denial():
    headers, _ = get("/", 503, "application/json", 0)
    require(headers.get_all("cache-control") == ["private, no-store"])
    require(headers.get_all("referrer-policy") == ["no-referrer"])
    require(
        headers.get_all("x-robots-tag") == ["noindex"] and "set-cookie" not in headers
    )


class Homepage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.reading = False
        self.pages = []

    def handle_starttag(self, tag, attrs):
        if tag == "script" and dict(attrs).get("id") == "__NEXT_DATA__":
            require(dict(attrs).get("type") == "application/json" and not self.pages)
            self.reading = True

    def handle_data(self, data):
        if self.reading:
            self.pages.append(json.loads(data, object_pairs_hook=unique))

    def handle_endtag(self, tag):
        if tag == "script":
            self.reading = False


def guest_actions(password_mode):
    require(password_mode in ("disabled", "login-only", "account-mail"))
    actions = {
        "sign-in-github": dict(
            href="/accounts/github/login/",
            method="POST",
            input="sign-in",
            type="application/x-www-form-urlencoded",
            requires=["csrf"],
            values={},
        )
    }
    paths = {}
    if password_mode != "disabled":
        paths["sign-in-email"] = "sign-in"
    if password_mode == "account-mail":
        paths.update({"sign-up-email": "signup", "reset-password": "password-reset"})
    for name, path in paths.items():
        actions[name] = dict(
            href=f"/api/v2/account/auth/{path}/",
            method="POST",
            input=name,
            type="application/json",
            requires=["csrf"],
            values={},
        )
    return actions


def public_journey(*, cookie=None, password_mode="disabled"):
    _, html = get("/", 200, "text/html", LIMIT, cookie=cookie)
    page = Homepage()
    page.feed(html.decode())
    page.close()
    require(
        len(page.pages) == 1
        and page.pages[0]["page"] == "/"
        and page.pages[0]["buildId"]
    )
    headers, body = get("/api/v2/session/", 200, MEDIA, 65536, cookie=cookie)
    require(len(headers.get_all("cache-control", [])) == 1)
    directives = {item.strip().lower() for item in headers["cache-control"].split(",")}
    require("no-store" in directives and "public" not in directives)
    cookies = headers.get_all("set-cookie", [])
    if SESSION_DELETION in cookies:
        cookies.remove(SESSION_DELETION)
    require(len(cookies) == 1)
    token, *attributes = cookies[0].split(";")
    require(re.fullmatch(r"csrftoken=[a-zA-Z0-9]+", token))
    require("secure" in {part.strip().lower() for part in attributes})
    session = json.loads(body, object_pairs_hook=unique)
    data = session["data"]
    require(data["user"] is None and re.fullmatch(r"[a-zA-Z0-9]{64}", data["csrf"]))
    flags = data["feature_flags"]
    require(
        flags["auth_github"] is True
        and flags["auth_google"] is False
        and flags["auth_facebook"] is False
    )
    require(session["_actions"] == guest_actions(password_mode))


def smoke(record, args, client, account):
    """Observe the reviewed guest surface only during the same live opening."""
    arn = target(record, args, account, "smoke")
    s3 = client("s3")
    kvs = client("cloudfront-keyvaluestore")
    evidence = candidate(s3, record, account, args[0])
    before = gate(kvs, arn, evidence[0], "opening")
    public_journey()
    require(candidate(s3, record, account, args[0]) == evidence)
    require(gate(kvs, arn, evidence[0], "opening") == before)
    return True
