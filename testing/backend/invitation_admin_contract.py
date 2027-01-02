"""Project reviewed invitation management additions over membership."""

import json
from copy import deepcopy
from pathlib import Path

from contracts import fingerprint
from terms_contract import LINK, _reserve_links

DIGEST = "dc26117fb2f75dfb51aaa5bde5836c3620f3aaf377eae8458ef1ce8678761ea0"
RELATION = "membership-invitations"


def extend_schema(original):
    data = Path(__file__).with_name("invitation_admin_schema.json").read_bytes()
    if fingerprint(data) != DIGEST:
        raise ValueError("Check the invitation administration review.")
    delta = json.loads(data)
    schema = deepcopy(original)
    components = schema["components"]["schemas"]
    if components.keys() & delta["components"].keys():
        raise ValueError("Invitation administration components must be new.")
    expected_paths = {
        "/api/v2/admin/memberships/invitations/",
        "/api/v2/admin/memberships/invitations/{invitation_id}/",
    }
    if set(delta["paths"]) != expected_paths:
        raise ValueError("Check the invitation administration paths.")
    list_path = "/api/v2/admin/memberships/invitations/"
    if expected_paths & schema["paths"].keys() != {list_path}:
        raise ValueError("The invitation issuance path must exist first.")
    if schema["paths"][list_path].get("post") != delta["paths"][list_path].get("post"):
        raise ValueError("The invitation issuance contract must remain unchanged.")
    _reserve_links(components, RELATION)
    member = components["SessionEnvelope"]["oneOf"][2]["properties"]["_links"]
    member["properties"][RELATION] = LINK
    denied = member["not"]["anyOf"]
    denied[:] = [row for row in denied if row["required"] != [RELATION]]
    schema["paths"].update(delta["paths"])
    components.update(delta["components"])
    return schema
