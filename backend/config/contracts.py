"""HTTP metadata for versioned serializer projections."""

from .media_schema import describe_media, media_components, reference


def resource_headers(path, method, operation):
    """Describe the metadata sent by the versioned views."""
    if path.startswith("wheels/"):
        return
    responses = operation["responses"]
    if method != "get":
        parameters = operation.setdefault("parameters", [])
        for name in (
            ["X-CSRFToken", "If-Match"] if method == "patch" else ["X-CSRFToken"]
        ):
            parameters.append(
                {
                    "name": name,
                    "in": "header",
                    "required": True,
                    "schema": {"type": "string"},
                }
            )
    if path == "account/" and method == "delete":
        operation["requestBody"] = {
            "required": True,
            "content": {"application/json": {"schema": reference("DeletionRequest")}},
        }
    if method in {"patch", "post"}:
        operation["requestBody"]["required"] = True
    if path == "teas/{id}/" and method == "patch":
        content = operation["requestBody"]["content"]["application/json"]
        content["schema"] = {"allOf": [content["schema"]], "minProperties": 1}
    if "201" in responses:
        responses["201"]["headers"] = {
            "Location": {"required": True, "schema": {"type": "string"}}
        }
    if "{id}" in path:
        responses["200"]["headers"] = {
            "ETag": {"required": True, "schema": {"type": "string"}}
        }
    elif method == "get" and path in ("tastings/", "teas/", "trash/"):
        responses["200"]["headers"] = {
            "Link": {
                "description": "Relative next or prev links when available.",
                "schema": {"type": "string"},
            }
        }


def account_schemas(schemas):
    schemas["DeletionRequest"] = {
        "type": "object",
        "properties": {
            "confirm": {"type": "boolean", "enum": [True]},
            "confirmation": {"type": "string", "pattern": "^[0-9a-f]{64}$"},
        },
        "required": ["confirm", "confirmation"],
        "additionalProperties": False,
    }
    for name in (
        "PasswordOutcome",
        "AccountDetails",
        "AccountExport",
        "ExportTea",
        "ExportTasting",
        "ExportObservation",
        "ExportPick",
        "ExportGrant",
        "ExportPurged",
    ):
        if name in schemas:
            schemas[name]["additionalProperties"] = False
    if "AccountDetails" in schemas:
        fields = schemas["AccountDetails"]["properties"]
        fields["receipt"] = {"oneOf": [reference("TermsReceipt"), {"enum": [None]}]}
    if "AccountExport" in schemas:
        schemas["AccountExport"]["properties"]["schema_version"]["enum"] = [1]


def resource_schemas(schemas):
    """Constrain state updates and single-field sharing changes."""
    for name in (
        "Terms",
        "TermsReceipt",
        "TermsDocument",
        "TermsAcceptanceRequest",
        "TermsDismissalRequest",
    ):
        if name in schemas:
            schemas[name]["additionalProperties"] = False
    if "TermsAcceptanceRequest" in schemas:
        schemas["TermsAcceptanceRequest"]["properties"]["accepted"]["enum"] = [True]
    if "Terms" in schemas:
        schemas["Terms"]["properties"]["state"]["enum"] = [
            "registration",
            "required",
            "current",
            "notice",
            "dismissed",
        ]
        for component in ("TermsDocument", "TermsReceipt"):
            fields = schemas[component]["properties"]
            fields["kind"]["enum"] = ["terms"]
            fields["locale"]["enum"] = ["en", "ua", "cs"]
            fields["digest"]["pattern"] = "^[0-9a-f]{64}$"
        schemas["Terms"]["properties"]["receipt"] = {
            "oneOf": [reference("TermsReceipt"), {"enum": [None]}]
        }
    for name in ("TastingState", "SharingState", "PatchedTastingStateRequest"):
        if name in schemas:
            schemas[name].update(
                required=sorted(schemas[name]["properties"]),
                additionalProperties=False,
            )
    grant = schemas.get("PatchedSharingChangeRequest")
    if grant:
        grant.update(
            additionalProperties=False,
            oneOf=[
                {
                    "type": "object",
                    "properties": {field: grant["properties"][field]},
                    "required": [field],
                }
                for field in ("enabled", "include_notes")
            ],
        )


def http_contract(result, **kwargs):
    schemas = result["components"]["schemas"]
    text = {"type": "string"}
    children = {"type": "array", "items": reference("WheelNode")}
    schemas["WheelNode"] = {
        "type": "object",
        "properties": {
            "id": {"type": "string", "format": "uuid"},
            "kind": {"type": "string", "enum": ["leaf", "category"]},
            "color": text,
            "ring": text,
            "family_key": {"type": "string", "pattern": "^flowing-family-[0-9]+$"},
            "children": children,
            **{code: {"type": "string", "minLength": 1} for code in ("en", "ua", "cs")},
        },
        "required": ["id", "kind", "color", "en", "ua"],
        "additionalProperties": False,
    }
    for name in ("Wheel", "PublicWheel"):
        wheel = schemas[name]
        wheel["properties"]["root"] = {
            "type": "object",
            "properties": {"children": children, "color": text},
            "required": ["children", "color"],
            "additionalProperties": False,
        }
        wheel["required"] = sorted(
            wheel["properties"].keys()
            - {"edition", "alternatives", "previews", "premium_order"}
        )
    for name in ("PublicResult", "PublicWheel", "PublicTea", "GroupData"):
        schemas[name]["additionalProperties"] = False
    proof = schemas["ConfirmationRequest"]
    proof["properties"]["entry_versions"].update(minProperties=1, maxProperties=100)
    proof["additionalProperties"] = False
    submission = schemas["SubmissionRequest"]
    submission["oneOf"] = [
        {
            "type": "object",
            "properties": {source: submission["properties"][source]},
            "required": [source],
        }
        for source in ("inline", "tea")
    ]
    submission["properties"]["groups"].update(minItems=1, maxItems=20)
    schemas["ObservationRequest"]["properties"]["picks"].update(
        minItems=1, uniqueItems=True
    )
    for component in ("FieldProblem", "Problem"):
        if component in schemas:
            schemas[component]["additionalProperties"] = False
    account_schemas(schemas)
    resource_schemas(schemas)
    schemas.update(media_components())
    for path, methods in result["paths"].items():
        if path.startswith("/api/v2/"):
            for method, operation in methods.items():
                resource_headers(path.removeprefix("/api/v2/"), method, operation)
                describe_media(operation, schemas)
    return result


def problem_responses(*statuses):
    from .serializers import ProblemSerializer

    return {(code, "application/problem+json"): ProblemSerializer for code in statuses}
