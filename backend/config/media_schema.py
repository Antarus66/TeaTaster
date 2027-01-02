"""Describe the controls of each negotiated v2 representation."""

from .social import PROVIDERS

JSON = "application/json"
MEDIA = "application/vnd.tea-taster+json"
TAG = {"type": "string", "pattern": r'^"[\x21\x23-\x7e\x80-\xff]+"$'}
HREF = {"type": "string", "minLength": 1}


def reference(name):
    return {"$ref": f"#/components/schemas/{name}"}


def closed(required=None, optional=None):
    """Keep empty forms and terminal control sets closed too."""
    shape = {
        "type": "object",
        "properties": {**(required or {}), **(optional or {})},
        "additionalProperties": False,
    }
    if required:
        shape["required"] = list(required)
    return shape


def literal(value):
    return {"type": "boolean" if isinstance(value, bool) else "string", "enum": [value]}


LINK_RELATIONS = frozenset(
    "self current-wheel wheel membership tea-types teas timeline tasting trash "
    "next prev review sharing state terms account export-account "
    "membership-plans membership-matrix membership-grants membership-invitation "
    "membership-invitations".split()
)


def links(*names, optional=()):
    """Allow new links and restrict known relations to their scopes."""
    shape = closed(
        {name: reference("NavigationLink") for name in names},
        {name: reference("NavigationLink") for name in optional},
    )
    shape["additionalProperties"] = reference("NavigationLink")
    misplaced = LINK_RELATIONS.difference(names, optional)
    shape["not"] = {
        "anyOf": [
            {
                "type": "object",
                "properties": {name: reference("NavigationLink")},
                "required": [name],
            }
            for name in sorted(misplaced)
        ]
    }
    return shape


def proofs(*required):
    return {
        "type": "array",
        "items": {"type": "string", "enum": list(required)},
        "uniqueItems": True,
        "minItems": len(required),
        "maxItems": len(required),
    }


def action(name, *, method="POST", media=JSON, validator=None, **values):
    fields = {
        "href": HREF,
        "method": literal(method),
        "type": literal(media),
        "input": literal(name),
        "values": reference("NoControls"),
        "requires": reference("ConditionalProofs" if validator else "CsrfProof"),
    }
    if values:
        fields["values"] = closed(
            {key: literal(value) for key, value in values.items()}
        )
    if validator:
        fields["validator"] = validator
    return closed(fields)


def patch(name, *, targeted=False, **values):
    proof = TAG if targeted else literal("self")
    return action(name, method="PATCH", validator=proof, **values)


def media_components():
    return {
        "NavigationLink": closed({"href": HREF}),
        "NoControls": closed(),
        "ConditionalProofs": proofs("csrf", "if-match"),
        "CsrfProof": proofs("csrf"),
        "SignInForm": action("sign-in", media="application/x-www-form-urlencoded"),
        "TeaEditor": patch("edit-tea"),
        "RowTeaEditor": patch("edit-tea", targeted=True),
        "RowRestore": patch("restore", targeted=True, state="active"),
    }


def refine(data, **fields):
    """Bind the available controls to the corresponding data variant."""
    return {"allOf": [data, {"type": "object", "properties": fields}]}


def envelope(data, navigation, actions=None, *, items=None):
    fields = {
        "data": data,
        "_links": navigation,
        "_actions": actions or reference("NoControls"),
    }
    if items:
        fields["_items"] = items
    return closed(fields)


def rows(navigation, actions=None, *, limit=100):
    # OpenAPI 3.0 can constrain the values but not the key syntax.
    return {
        "type": "object",
        "description": "One entry per result keyed by its positive decimal ID.",
        "maxProperties": limit,
        "additionalProperties": closed(
            {"_links": navigation, "_actions": actions or reference("NoControls")}
        ),
    }


def session(data):
    providers = {"sign-in-" + name: reference("SignInForm") for name in PROVIDERS}
    providers.update(
        {
            name: action(name)
            for name in ("sign-in-email", "sign-up-email", "reset-password")
        }
    )
    guest = envelope(
        refine(data, user={"enum": [None]}),
        links("current-wheel", "wheel"),
        closed(optional=providers),
    )
    pending = envelope(
        refine(data, user={"enum": [None]}),
        links("current-wheel", "wheel", "terms"),
        closed({"sign-out": action("sign-out", method="DELETE", media="none")}),
    )
    owner = envelope(
        refine(data, user=reference("Account")),
        links(
            "current-wheel",
            "wheel",
            "membership",
            "tea-types",
            "teas",
            "timeline",
            "tasting",
            "trash",
            "terms",
            "account",
            optional=(
                "membership-plans",
                "membership-matrix",
                "membership-grants",
                "membership-invitation",
                "membership-invitations",
            ),
        ),
        closed(
            {
                "sign-out": action("sign-out", method="DELETE", media="none"),
                "create-tea": action("create-tea"),
                "save-tasting": action("save-tasting"),
            }
        ),
    )
    registration = envelope(
        refine(data, user=reference("Account")),
        links("current-wheel", "wheel", "terms", "account"),
        closed({"sign-out": action("sign-out", method="DELETE", media="none")}),
    )
    return {"oneOf": [guest, pending, owner, registration]}


def account(data):
    delete = action("delete-account", method="DELETE")
    delete["properties"]["values"] = closed(
        {"confirmation": {"type": "string", "pattern": "^[0-9a-f]{64}$"}}
    )
    actions = {
        "verify-" + purpose: action(
            "verify",
            media="application/x-www-form-urlencoded",
            next="/account",
            purpose=purpose,
        )
        for purpose in ("delete", "export")
    }
    for purpose in ("delete", "export"):
        name = "verify-" + purpose
        actions[name] = {
            "oneOf": [
                actions[name],
                action("verify-password", next="/account", purpose=purpose),
            ]
        }
    actions["delete-account"] = delete
    return envelope(
        data,
        links("self", optional=("export-account",)),
        closed(optional=actions),
    )


def terms(data):
    review = refine(data, state={"enum": ["registration", "required"]})
    notice = refine(data, state=literal("notice"))
    dismiss = closed({"dismiss-notice": action("dismiss-notice")})
    done = refine(data, state={"enum": ["dismissed", "current"]})
    submit = closed({"accept-terms": action("accept-terms")})
    return {
        "oneOf": [
            envelope(review, links("self"), submit),
            envelope(notice, links("self"), dismiss),
            envelope(done, links("self")),
        ]
    }


def self_link(data):
    return envelope(data, links("self"))


def tea_actions(archived, *, targeted=False):
    relation = "reactivate" if archived else "archive"
    return closed(
        {
            "edit-tea": reference("RowTeaEditor" if targeted else "TeaEditor"),
            relation: patch(relation, targeted=targeted, archive=not archived),
        }
    )


def tea(data):
    return {
        "oneOf": [
            envelope(
                refine(
                    data,
                    archived_at={"type": "string"} if archived else {"enum": [None]},
                ),
                links("self"),
                tea_actions(archived),
            )
            for archived in (False, True)
        ]
    }


def teas(data):
    actions = {"oneOf": [tea_actions(flag, targeted=True) for flag in (False, True)]}
    return envelope(
        data,
        links("self", optional=("next",)),
        items=rows(links("self"), actions),
    )


def timeline(data):
    return envelope(
        data,
        links("self", optional=("next", "prev")),
        items=rows(links("review"), limit=20),
    )


def receipt(data):
    return envelope(data, links(optional=("review",)))


def tasting(data):
    return envelope(
        data,
        links("self", "wheel", "sharing", "state"),
        closed(
            {
                "edit-metadata": patch("edit-metadata"),
                "move-to-trash": patch("move-to-trash", targeted=True, state="trashed"),
            }
        ),
    )


def state(data):
    active = envelope(
        refine(data, state=literal("active")),
        links("self", "review"),
        closed({"move-to-trash": patch("move-to-trash", state="trashed")}),
    )
    trashed = envelope(
        refine(data, state=literal("trashed")),
        links("self"),
        closed({"restore": patch("restore", state="active")}),
    )
    return {"oneOf": [active, trashed]}


def trash(data):
    navigation = links("self", optional=("next",))
    items = rows(links("state"), closed({"restore": reference("RowRestore")}))
    entries = {"type": "array", "items": reference("TrashEntry")}
    empty = envelope(
        refine(data, results={**entries, "maxItems": 0}),
        links("self"),
        items={**items, "maxProperties": 0},
    )
    nonempty = envelope(
        refine(data, results={**entries, "minItems": 1}),
        navigation,
        closed({"purge": action("purge")}),
        items={**items, "minProperties": 1},
    )
    return {"oneOf": [empty, nonempty]}


def sharing(data):
    private = envelope(
        refine(data, enabled=literal(False)),
        links("self"),
        closed({"enable-sharing": patch("sharing-enabled", enabled=True)}),
    )
    shared = envelope(
        refine(data, enabled=literal(True)),
        links("self"),
        closed(
            {
                "change-note-consent": patch("change-note-consent"),
                "disable-sharing": patch("sharing-enabled", enabled=False),
            }
        ),
    )
    return {"oneOf": [private, shared]}


def membership_matrix(data):
    return envelope(
        data,
        links("self"),
        closed(
            {
                "update-matrix": action(
                    "update-membership-matrix",
                    method="PATCH",
                    validator=literal("self"),
                ),
            }
        ),
    )


def membership_plans(data):
    return envelope(
        data,
        links("self", "matrix", "plan"),
        closed(
            {
                "create-plan": action("create-membership-plan"),
            }
        ),
    )


def membership_plan(data):
    return envelope(
        data,
        links("self"),
        closed(
            {
                "update-plan": action(
                    "update-membership-plan", method="PATCH", validator=literal("self")
                ),
                "delete-plan": action(
                    "delete-membership-plan", method="DELETE", validator=literal("self")
                ),
            }
        ),
    )


def membership_grant(data):
    return envelope(
        data,
        links("self"),
        closed(
            {
                "revoke-grant": action(
                    "revoke-membership-grant",
                    method="DELETE",
                    validator=literal("self"),
                ),
                "replace-grant": action(
                    "replace-membership-grant", method="POST", validator=literal("self")
                ),
            }
        ),
    )


def membership_grant_page(data):
    return envelope(
        data,
        links("self", "grant", "members", optional=("next", "prev")),
        closed(
            {
                "create-grant": action("create-membership-grant"),
            }
        ),
    )


def membership_invitation_detail(data):
    return envelope(
        data,
        links("self"),
        closed(
            optional={
                "revoke-membership-invitation": action(
                    "revoke-membership-invitation",
                    method="PATCH",
                    validator=literal("self"),
                ),
                "resend-membership-invitation": action("resend-membership-invitation"),
            }
        ),
    )


def membership_invitation_list(data):
    item = membership_invitation_detail({"type": "object"})
    item["properties"].pop("data")
    item["required"].remove("data")
    return envelope(
        data,
        links("self", optional=("next",)),
        closed(
            {"create-membership-invitation": action("create-membership-invitation")}
        ),
        items={"type": "object", "maxProperties": 50, "additionalProperties": item},
    )


def membership_invitation(data):
    return envelope(
        data,
        links(),
        closed(
            optional={
                "membership-invitation-proof": action("membership-invitation-proof"),
                "membership-invitation-accept": action("membership-invitation-accept"),
            }
        ),
    )


def public_tasting(data):
    return envelope(data, reference("NoControls"))


REPRESENTATIONS = {
    "v2_membership_member_search": ("MembershipMemberSearchEnvelope", public_tasting),
    "v2_membership": ("MembershipEnvelope", public_tasting),
    "v2_membership_matrix": ("MembershipMatrixEnvelope", membership_matrix),
    "v2_update_membership_matrix": ("MembershipMatrixEnvelope", membership_matrix),
    "v2_membership_plans": ("MembershipPlansEnvelope", membership_plans),
    "v2_create_membership_plan": ("MembershipPlanEnvelope", membership_plan),
    "v2_membership_plan": ("MembershipPlanEnvelope", membership_plan),
    "v2_update_membership_plan": ("MembershipPlanEnvelope", membership_plan),
    "v2_membership_grants": ("MembershipGrantsEnvelope", membership_grant_page),
    "v2_create_membership_grant": ("MembershipGrantEnvelope", membership_grant),
    "v2_membership_grant": ("MembershipGrantEnvelope", membership_grant),
    "v2_revoke_membership_grant": ("MembershipGrantEnvelope", membership_grant),
    "v2_replace_membership_grant": ("MembershipGrantEnvelope", membership_grant),
    "v2_membership_invitations": (
        "MembershipInvitationListEnvelope",
        membership_invitation_list,
    ),
    "v2_membership_invitation": (
        "MembershipInvitationDetailEnvelope",
        membership_invitation_detail,
    ),
    "v2_revoke_membership_invitation": (
        "MembershipInvitationDetailEnvelope",
        membership_invitation_detail,
    ),
    "v2_issue_membership_invitation": (
        "MembershipInvitationReceiptEnvelope",
        public_tasting,
    ),
    "v2_resend_membership_invitation": (
        "MembershipInvitationReceiptEnvelope",
        public_tasting,
    ),
    "v2_resume_membership_invitation": (
        "MembershipInvitationPreviewEnvelope",
        membership_invitation,
    ),
    "v2_inspect_membership_invitation": (
        "MembershipInvitationPreviewEnvelope",
        membership_invitation,
    ),
    "v2_request_membership_invitation_proof": (
        "MembershipInvitationProofEnvelope",
        public_tasting,
    ),
    "v2_accept_membership_invitation": (
        "MembershipInvitationAcceptedEnvelope",
        public_tasting,
    ),
    "v2_account": ("AccountDetailsEnvelope", account),
    "v2_export_account": ("AccountExportEnvelope", public_tasting),
    "v2_terms": ("TermsEnvelope", terms),
    "v2_accept_terms": ("TermsEnvelope", terms),
    "v2_session": ("SessionEnvelope", session),
    "v2_current_wheel": ("WheelEnvelope", self_link),
    "v2_pinned_wheel": ("WheelEnvelope", self_link),
    "v2_tea_types": ("TeaTypesEnvelope", self_link),
    "v2_teas": ("TeaPageEnvelope", teas),
    "v2_create_tea": ("TeaEnvelope", tea),
    "v2_tea_detail": ("TeaEnvelope", tea),
    "v2_update_tea": ("TeaEnvelope", tea),
    "v2_timeline": ("TimelineEnvelope", timeline),
    "v2_save_tasting": ("ReceiptEnvelope", receipt),
    "v2_tasting_detail": ("TastingEnvelope", tasting),
    "v2_correct_tasting": ("TastingEnvelope", tasting),
    "v2_state": ("StateEnvelope", state),
    "v2_set_state": ("StateEnvelope", state),
    "v2_sharing": ("SharingEnvelope", sharing),
    "v2_update_sharing": ("SharingEnvelope", sharing),
    "v2_trash": ("TrashEnvelope", trash),
    "v2_public_tasting": ("PublicTastingEnvelope", public_tasting),
}


REPRESENTATIONS.update(
    {
        "v2_password_" + operation: ("PasswordOutcomeEnvelope", public_tasting)
        for operation in (
            "signup",
            "login",
            "verify_link",
            "verify",
            "reset_request",
            "reset_link",
            "reset",
            "proof",
        )
    }
)


def describe_media(operation, schemas):
    """Replace the extra renderer's default copy of the JSON schema."""
    for code, response in operation["responses"].items():
        headers = response.setdefault("headers", {})
        headers["Vary"] = {
            "required": True,
            "description": "Varies on Accept and Cookie.",
            "schema": {"type": "string"},
        }
        if code not in ("200", "201"):
            continue
        if "ETag" in headers or operation["operationId"] == "v2_create_tea":
            headers["ETag"] = {
                "required": True,
                "description": "Strong validator for this target and media type.",
                "schema": TAG,
            }
        name, build = REPRESENTATIONS[operation["operationId"]]
        content = response["content"]
        schemas[name] = build(content[JSON]["schema"])
        content[MEDIA] = {"schema": reference(name)}
