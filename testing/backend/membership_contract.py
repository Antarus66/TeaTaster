"""Project reviewed membership additions over the immutable baseline."""

import json
from copy import deepcopy
from pathlib import Path

from contracts import fingerprint
from terms_contract import LINK, _reserve_links

DIGEST = "7d0a282f07ceab6126f67ff205b21bad08c92b3e2cd20a9f8eef97c8b32f2d8b"
RELATIONS = (
    "membership",
    "membership-grants",
    "membership-invitation",
    "membership-matrix",
    "membership-plans",
)


def extend_schema(original):
    data = Path(__file__).with_name("membership_schema.json").read_bytes()
    if fingerprint(data) != DIGEST:
        raise ValueError("Check the membership contract review.")
    delta = json.loads(data)
    schema = deepcopy(original)
    components = schema["components"]["schemas"]
    if schema["paths"].keys() & delta["paths"].keys():
        raise ValueError("Membership routes must be new.")
    if components.keys() & delta["components"].keys():
        raise ValueError("Membership components must be new.")
    for relation in RELATIONS:
        _reserve_links(components, relation)
    account = components["Account"]
    account["properties"]["membership"] = {"$ref": "#/components/schemas/Membership"}
    account["required"] = sorted([*account["required"], "membership"])
    export = components["AccountExport"]
    export["properties"]["memberships"] = {
        "type": "array",
        "items": {"$ref": "#/components/schemas/ExportMembership"},
    }
    export["required"] = sorted([*export["required"], "memberships"])
    member = components["SessionEnvelope"]["oneOf"][2]["properties"]["_links"]
    for relation in RELATIONS:
        member["properties"][relation] = LINK
        denied = member["not"]["anyOf"]
        denied[:] = [row for row in denied if row["required"] != [relation]]
    member["required"].insert(2, "membership")
    schema["paths"].update(delta["paths"])
    components.update(delta["components"])
    return schema
