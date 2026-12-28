"""Extend the active contract and preserve the historical release."""

import json
from copy import deepcopy
from pathlib import Path

from contracts import fingerprint

DIGEST = "1c372eb92cb6437542efb5e111ccd88533b43505cfd8a97348177eae2afc4502"
ACCOUNT_DIGEST = "3badcd47eabbab68cbc9bb00d162402e8b89ac56238494d267cbd2f3973511d2"
LINK = {"$ref": "#/components/schemas/NavigationLink"}


def _reserve_links(value, relation):
    if isinstance(value, list):
        for item in value:
            _reserve_links(item, relation)
    if not isinstance(value, dict):
        return
    for key, child in value.items():
        if key == "_links" and "not" in child:
            forbidden = child["not"]["anyOf"]
            forbidden.append(
                {
                    "type": "object",
                    "properties": {relation: LINK},
                    "required": [relation],
                }
            )
            forbidden.sort(key=lambda item: item["required"])
        else:
            _reserve_links(child, relation)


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
    _reserve_links(components, "terms")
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
    return _extend_dismissal(_extend_account(schema))


def _extend_account(schema):
    data = Path(__file__).with_name("account_schema.json").read_bytes()
    if fingerprint(data) != ACCOUNT_DIGEST:
        raise ValueError("Check the account data review.")
    delta = json.loads(data)
    components = schema["components"]["schemas"]
    for relation in ("account", "export-account"):
        _reserve_links(components, relation)
    member = components["SessionEnvelope"]["oneOf"][2]
    links = member["properties"]["_links"]
    links["properties"]["account"] = LINK
    links["required"].append("account")
    denied = links["not"]["anyOf"]
    denied[:] = [row for row in denied if row["required"] != ["account"]]
    components.update(delta["components"])
    schema["paths"].update(delta["paths"])
    return schema


def extend_routes(projected):
    routes = projected["routes"]
    position = routes.index(["api/v2/session/", "v2-session", []])
    routes.insert(position + 1, ["api/v2/account/terms/", "v2-terms", []])
    methods = projected["methods"].copy()
    methods["v2-terms"] = deepcopy(methods["v2-teas"])
    routes.insert(position + 2, ["api/v2/account/", "v2-account", []])
    routes.insert(position + 3, ["api/v2/account/export/", "v2-export-account", []])
    routes.insert(
        position + 2, ["api/v2/account/terms/dismissals/", "v2-dismiss-notice", []]
    )
    methods["v2-dismiss-notice"] = deepcopy(methods["v2-purges"])
    methods["v2-account"] = deepcopy(methods["v2-session"])
    methods["v2-export-account"] = deepcopy(methods["v2-tea-types"])
    return projected | {"methods": methods}


def extend_runtime(runtime):
    name = "0020_termsnoticedismissal"
    runtime["migrations"][name + ".py"] = (
        "90288548fec903f392ade27d6593d78676fbbc8f7a99ad0e0a90b0b5bc493855"
    )
    runtime["seed"]["applied"].append(name)


def _extend_dismissal(schema):
    models = schema["components"]["schemas"]
    models["TermsDismissalRequest"] = {
        "type": "object",
        "properties": {"version": {"type": "string", "minLength": 1, "maxLength": 64}},
        "required": ["version"],
        "additionalProperties": False,
    }
    models["Terms"]["properties"]["state"]["enum"].append("dismissed")
    variants = models["TermsEnvelope"]["oneOf"]
    notice = deepcopy(variants[0])
    props = notice["properties"]
    props["data"]["allOf"][1]["properties"]["state"] = {
        "type": "string",
        "enum": ["notice"],
    }
    actions = props["_actions"]
    control = actions["properties"].pop("accept-terms")
    control["properties"]["input"]["enum"] = ["dismiss-notice"]
    actions["properties"]["dismiss-notice"] = control
    actions["required"] = ["dismiss-notice"]
    done = variants[1]["properties"]["data"]["allOf"][1]
    done["properties"]["state"]["enum"] = ["dismissed", "current"]
    variants.insert(1, notice)

    path = "/api/v2/account/terms/"
    operation = deepcopy(schema["paths"][path]["post"])
    operation["operationId"] = "v2_dismiss_notice"
    operation["security"] = [{"cookieAuth": []}]
    operation["requestBody"]["content"]["application/json"]["schema"] = {
        "$ref": "#/components/schemas/TermsDismissalRequest"
    }
    headers = operation["responses"].pop("200")["headers"]
    operation["responses"]["204"] = {
        "description": "No response body",
        "headers": headers,
    }
    schema["paths"][path + "dismissals/"] = {"post": operation}
    return schema
