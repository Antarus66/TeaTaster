"""Independent operation contract for the versioned API."""

import json
from copy import deepcopy
from pathlib import Path

import resource_contract
from contracts import fingerprint

SCHEMA_DIGEST = "385bfedc523710d6d12ae5fb4e64b5f76becfb758986fac415f87e366eb6df6d"
PREFIX = "/api/v2/"
WHEELS = ("wheels/current/", "wheels/{id}/")
WHEEL_OPERATIONS = {("get", PREFIX + route) for route in WHEELS}
OPERATIONS = WHEEL_OPERATIONS | resource_contract.response_keys().keys()
ROUTES = [
    ["api/v2/wheels/current/", "v2-current-wheel", []],
    ["api/v2/wheels/<int:pk>/", "v2-pinned-wheel", ["pk"]],
]
WHEEL_RESPONSES = {
    "200": "application/json",
    "404": "application/problem+json",
    "406": "application/problem+json",
}


def complete(paths, legacy):
    """Match both inventories exactly. Do not ignore future prefixes."""
    present = {(method, path) for path, methods in paths.items() for method in methods}
    return present == legacy | OPERATIONS


def wheel_contract(operation):
    responses = operation["responses"]
    return set(responses) == WHEEL_RESPONSES.keys() and all(
        set(responses[status]["content"]) == resource_contract.media_set(media)
        and "Vary" in responses[status].get("headers", {})
        for status, media in WHEEL_RESPONSES.items()
    )


def verify_additions(baseline, candidate, components):
    """Check versioned additions without copying v1."""
    legacy = {
        (method, path)
        for path, methods in baseline["paths"].items()
        for method in methods
    }
    if not complete(candidate["paths"], legacy):
        return "operation set"
    schemas = candidate["components"]["schemas"]
    old = set(baseline["components"]["schemas"])
    if set(schemas) != old | set(components):
        return "component set"
    for name in components:
        if schemas[name] != components[name]:
            return f"component {name}"
    for method, path in WHEEL_OPERATIONS:
        op = candidate["paths"][path][method]
        if not wheel_contract(op):
            return f"wheel status or media for {method} {path}"
    for method, path in resource_contract.response_keys():
        op = candidate["paths"][path][method]
        if reason := resource_contract.check_resource(method, path, op):
            return f"{reason} for {method} {path}"
    return None


def expected_schema(original):
    """Apply the exact reviewed additions after checking the base."""
    document = Path(__file__).with_name("v2_schema.json").read_bytes()
    if fingerprint(document) != SCHEMA_DIGEST:
        raise ValueError("Check the v2 schema review.")
    changes = json.loads(document)
    schema = deepcopy(original)
    schema["paths"].update(changes["paths"])
    schema["components"]["schemas"].update(changes["components"])
    if reason := verify_additions(original, schema, changes["components"]):
        raise ValueError(reason)
    return schema


def extend_http(data):
    # Name the unchanged provider form so controls use Django reversal.
    provider = ["accounts/<str:provider>/login/", None, ["provider"]]
    data["routes"][data["routes"].index(provider)][1] = "provider-login"
    data["routes"].extend(ROUTES)
    data["methods"] = resource_contract.expected_methods()
    data["routes"].extend(item.django() for item in resource_contract.RESOURCES)
    reads = {}
    for index in ("005 GET", "006 GET"):
        body = data["requests"][index]["body"]
        identifier = "current" if index == "005 GET" else json.loads(body)["id"]
        reads[f"/api/v2/wheels/{identifier}/"] = {
            "status": 200,
            "body": body,
            "media": "application/json",
            "head": [200, "", str(len(body.encode()))],
            "allow": ["GET", "HEAD", "OPTIONS"],
            "failure": [
                406,
                "application/problem+json",
                {
                    "type": "urn:tea-taster:problem:not-acceptable",
                    "status": 406,
                    "title": "Not Acceptable",
                    "detail": "Request application/json.",
                },
            ],
        }
    data["versioned"] = reads
