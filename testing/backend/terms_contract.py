"""Extend the active contract and preserve the historical release."""

import json
from copy import deepcopy
from pathlib import Path

from contracts import fingerprint

DIGEST = "1c372eb92cb6437542efb5e111ccd88533b43505cfd8a97348177eae2afc4502"
LINK = {"$ref": "#/components/schemas/NavigationLink"}


def _reserve_links(value):
    if isinstance(value, list):
        for item in value:
            _reserve_links(item)
    if not isinstance(value, dict):
        return
    for key, child in value.items():
        if key == "_links" and "not" in child:
            forbidden = child["not"]["anyOf"]
            forbidden.append(
                {"type": "object", "properties": {"terms": LINK}, "required": ["terms"]}
            )
            forbidden.sort(key=lambda item: item["required"])
        else:
            _reserve_links(child)


def extend_schema(original):
    data = Path(__file__).with_name("terms_schema.json").read_bytes()
    if fingerprint(data) != DIGEST:
        raise ValueError("Check the terms review.")
    delta = json.loads(data)
    schema = deepcopy(original)
    components = schema["components"]["schemas"]
    variants = components["SessionEnvelope"]["oneOf"]
    guest, member = variants
    pending = deepcopy(guest)
    _reserve_links(components)
    for variant in (pending, member):
        links = variant["properties"]["_links"]
        links["properties"]["terms"] = LINK
        links["required"].append("terms")
        denied = links["not"]["anyOf"]
        denied[:] = [row for row in denied if row["required"] != ["terms"]]
    sign_out = member["properties"]["_actions"]["properties"]["sign-out"]
    pending["properties"]["_actions"] = {
        "type": "object",
        "properties": {"sign-out": sign_out},
        "required": ["sign-out"],
        "additionalProperties": False,
    }
    variants.insert(1, pending)
    schema["paths"]["/api/v2/account/terms/"] = delta["resource"]
    components.update(delta["components"])
    return schema


def extend_routes(projected):
    routes = projected["routes"]
    position = routes.index(["api/v2/session/", "v2-session", []])
    routes.insert(position + 1, ["api/v2/account/terms/", "v2-terms", []])
    methods = projected["methods"].copy()
    methods["v2-terms"] = deepcopy(methods["v2-teas"])
    return projected | {"methods": methods}
