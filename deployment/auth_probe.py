"""Private first-release route checks in an existing isolated tester context."""

from hashlib import sha256
import json
from pathlib import Path
import re
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
from journal import unique
from release import digest

HOST = "www.teawheel.com"
ORIGIN = "https://" + HOST
MEDIA = "application/vnd.tea-taster+json"
SESSION = "/api/v2/session/"
TESTER = "__Host-tea_tester"
GITHUB = {
    "href": "/accounts/github/login/",
    "input": "sign-in",
    "method": "POST",
    "requires": ["csrf"],
    "type": "application/x-www-form-urlencoded",
    "values": {},
}


def require(condition):
    if condition is not True:
        raise ValueError("Private sign-in observation failed")


def check_context(context, state, *, fresh=False):
    now = time.time()
    require(type(state["expires"]) is int and now < state["expires"] <= now + 900)
    cookies = context.cookies()
    by_name = {item["name"]: item for item in cookies}
    expected = {TESTER} if fresh else {TESTER, "csrftoken"}
    require(len(cookies) == len(expected) and set(by_name) == expected)
    for item in cookies:
        require(
            item["secure"] is True
            and item["domain"] == state["host"]
            and item["path"] == "/"
        )
    tester = by_name[TESTER]
    require(tester["httpOnly"] is True and tester["sameSite"] == "Lax")
    require(re.fullmatch("[a-f0-9]{64}", tester["value"]) is not None)
    require(sha256(tester["value"].encode()).hexdigest() == state["testerDigest"])
    if not fresh:
        require(bool(by_name["csrftoken"]["value"]))


def _request(context, path, status, *, form=None):
    """Use only the browser's own cookie jar. Never navigate a response."""
    url = ORIGIN + path
    headers = {"Accept": MEDIA} if status == 200 else {}
    if form is not None:
        headers["Origin"] = ORIGIN
    response = context.request.fetch(
        url,
        method="GET" if form is None else "POST",
        headers=headers,
        max_redirects=0,
        max_retries=0,
        ignore_https_errors=False,
        fail_on_status_code=False,
        timeout=10000,
        **({"form": form} if form is not None else {}),
    )
    try:
        require(response.url == url and response.status == status)
        headers = {name.lower(): value for name, value in response.headers.items()}
        require("location" not in headers and "refresh" not in headers)
        if status == 200:
            require(headers["content-type"].split(";")[0].strip() == MEDIA)
            require(
                "no-store"
                in {
                    item.strip().lower() for item in headers["cache-control"].split(",")
                }
            )
            body = response.body()
            require(len(body) <= 65536)
            return json.loads(body, object_pairs_hook=unique)
    finally:
        response.dispose()


def discover(context, state):
    session = _request(context, SESSION, 200)
    check_context(context, state)
    data = session["data"]
    require(data["user"] is None and session["_actions"] == {"sign-in-github": GITHUB})
    flags = data["feature_flags"]
    require(flags["auth_github"] is True)
    require(flags["auth_facebook"] is False and flags["auth_google"] is False)
    require(re.fullmatch("[a-zA-Z0-9]{64}", data["csrf"]) is not None)
    return data["csrf"]


def probe(context, *, candidate, identity, gate):
    """Collect route observations only. Never write a release decision or start OAuth."""
    stage = "private-context"
    try:
        require(candidate == digest(identity))
        origin = json.loads(
            Path(__file__).with_name("operator.json").read_bytes(),
            object_pairs_hook=unique,
        )["origin"]
        require(origin == ORIGIN and identity["host"] == HOST)
        state, etag = gate()
        require(
            isinstance(etag, str)
            and bool(etag)
            and type(state["version"]) is int
            and state["version"] == 1
            and state["mode"] == "test"
        )
        require(
            state["host"] == identity["host"]
            and state["deployment"] == identity["deployment"]
        )
        require(re.fullmatch("[a-f0-9]{64}", state["deployment"]) is not None)
        check_context(context, state, fresh=True)

        stage = "guest-discovery"
        csrf = discover(context, state)
        denials = {}
        for provider in ("facebook", "google"):
            # These negative controls must never follow an advertised form.
            start = "/accounts/" + provider + "/login/"
            stage = provider + "-login-post"
            check_context(context, state)
            _request(
                context, start, 404, form={"next": "/", "csrfmiddlewaretoken": csrf}
            )
            stage = provider + "-callback-get"
            check_context(context, state)
            _request(context, start + "callback/", 404)
            check_context(context, state)
            denials[provider] = {"login-post-denied": True, "callback-get-denied": True}

        stage = "guest-recheck"
        discover(context, state)
        stage = "gate-recheck"
        require(gate() == (state, etag))
        check_context(context, state)
        return dict(
            passed=True,
            candidate=candidate,
            discovery=["github"],
            denials=denials,
            observed=int(time.time()),
        )
    except Exception:
        # Transport errors can contain bodies, callback locations and browser cookies.
        return dict(passed=False, step=stage)
