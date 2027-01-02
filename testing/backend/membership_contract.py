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


def extend_http(projected):
    """Add reviewed membership routes and ordinary-member denials."""
    routes = [
        (
            "admin/memberships/members/",
            "membership-member-search",
            [],
            ["GET", "HEAD", "OPTIONS"],
            False,
        ),
        (
            "admin/memberships/plans/",
            "membership-plans",
            [],
            ["GET", "HEAD", "OPTIONS", "POST"],
            False,
        ),
        (
            "admin/memberships/plans/<slug:key>/",
            "membership-plan",
            ["key"],
            ["DELETE", "GET", "HEAD", "OPTIONS", "PATCH"],
            True,
        ),
        (
            "admin/memberships/grants/",
            "membership-grants",
            [],
            ["GET", "HEAD", "OPTIONS", "POST"],
            False,
        ),
        (
            "admin/memberships/grants/<uuid:grant_id>/",
            "membership-grant",
            ["grant_id"],
            ["DELETE", "GET", "HEAD", "OPTIONS"],
            False,
        ),
        (
            "admin/memberships/grants/<uuid:grant_id>/replacement/",
            "membership-grant-replacement",
            ["grant_id"],
            ["OPTIONS", "POST"],
            False,
        ),
        ("membership/", "membership", [], ["GET", "HEAD", "OPTIONS"], False),
        (
            "admin/memberships/matrix/",
            "membership-matrix",
            [],
            ["GET", "HEAD", "OPTIONS", "PATCH"],
            True,
        ),
        (
            "admin/memberships/invitations/",
            "membership-invitation-issue",
            [],
            ["GET", "HEAD", "OPTIONS", "POST"],
            False,
        ),
        (
            "admin/memberships/invitations/<uuid:invitation_id>/",
            "membership-invitation-detail",
            ["invitation_id"],
            ["GET", "HEAD", "OPTIONS", "PATCH"],
            True,
        ),
        (
            "admin/memberships/invitations/<uuid:invitation_id>/resend/",
            "membership-invitation-resend",
            ["invitation_id"],
            ["OPTIONS", "POST"],
            False,
        ),
        (
            "membership-invitations/inspect/",
            "membership-invitation-inspect",
            [],
            ["GET", "HEAD", "OPTIONS", "POST"],
            False,
        ),
        (
            "membership-invitations/proof/",
            "membership-invitation-proof",
            [],
            ["OPTIONS", "POST"],
            False,
        ),
        (
            "membership-invitations/accept/",
            "membership-invitation-accept",
            [],
            ["OPTIONS", "POST"],
            False,
        ),
    ]
    anchor = (
        projected["routes"].index(["api/v2/account/export/", "v2-export-account", []])
        + 1
    )
    for offset, (path, name, args, allow, patch) in enumerate(routes):
        full_name = "v2-" + name
        projected["routes"].insert(anchor + offset, ["api/v2/" + path, full_name, args])
        admin = path.startswith("admin/")
        status = 403 if admin else 405
        problem = {
            "type": "urn:tea-taster:problem:"
            + ("forbidden" if admin else "method-not-allowed"),
            "title": "Forbidden" if admin else "Method Not Allowed",
            "status": status,
            "detail": "Access to this resource is denied."
            if admin
            else "Use a supported request method.",
        }
        projected["methods"][full_name] = [
            403 if admin else 200,
            allow,
            "application/json" if patch else None,
            status,
            "application/problem+json",
            None,
            problem,
            True,
        ]
    return projected
