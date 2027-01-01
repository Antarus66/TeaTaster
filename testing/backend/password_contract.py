"""Project the reviewed email and password additions."""

import json
from copy import deepcopy
from pathlib import Path

from contracts import fingerprint

DIGEST = "8e555a7c156206402fa54d39651dd9fbb1aeb2bf121160be677377fc410f0a4a"
ROUTES = (
    ("signup/", "signup", False),
    ("sign-in/", "login", False),
    ("verify-email/", "verify", True),
    ("password-reset/", "reset-request", False),
    ("password-reset/confirm/", "reset", True),
    ("reauthenticate/", "proof", False),
)


def extend_schema(original):
    data = Path(__file__).with_name("password_schema.json").read_bytes()
    if fingerprint(data) != DIGEST:
        raise ValueError("Check the email and password contract review.")
    delta = json.loads(data)
    schema = deepcopy(original)
    components = schema["components"]["schemas"]
    if schema["paths"].keys() & delta["paths"].keys():
        raise ValueError("Password routes must be new.")
    if components.keys() & delta["components"].keys():
        raise ValueError("Password schema components must be new.")

    schema["paths"].update(delta["paths"])
    components.update(delta["components"])
    session = components["SessionEnvelope"]["oneOf"]
    session[0]["properties"]["_actions"]["properties"].update(delta["guestActions"])
    session.append(delta["registration"])
    account = components["AccountDetailsEnvelope"]["properties"]["_actions"][
        "properties"
    ]
    for name, password in delta["passwordProofActions"].items():
        account[name] = {"oneOf": [account[name], password]}
    return schema


def extend_http(projected):
    routes = projected["routes"].copy()
    methods = projected["methods"].copy()
    position = routes.index(["api/v2/session/", "v2-session", []]) + 1
    for offset, (path, operation, readable) in enumerate(ROUTES):
        name = "v2-password-" + operation
        routes.insert(position + offset, ["api/v2/account/auth/" + path, name, []])
        allowed = (
            ["GET", "HEAD", "OPTIONS", "POST"] if readable else ["OPTIONS", "POST"]
        )
        methods[name] = [
            404,
            allowed,
            None,
            404,
            "application/problem+json",
            None,
            {
                "type": "urn:tea-taster:problem:not-found",
                "title": "Not Found",
                "status": 404,
                "detail": "The requested resource is unavailable.",
            },
            True,
        ]
    return projected | {"routes": routes, "methods": methods}
