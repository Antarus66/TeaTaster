"""HTTP metadata for versioned serializer projections."""

from http import HTTPStatus

from .media_schema import describe_media, media_components, reference

PUBLIC = {
    "ready/",
    "session/",
    "wheels/current/",
    "wheels/{id}/",
    "public/tastings/{token}/",
}
SHARE = "tastings/{id}/share/"


def error(code, name="Detail"):
    return {
        "description": HTTPStatus(code).phrase,
        "content": {"application/json": {"schema": reference(name)}},
    }


def errors(route, method):
    responses = {}
    if route not in PUBLIC:
        responses["403"] = error(403)
    if "{id}" in route or route in ("wheels/current/", "public/tastings/{token}/"):
        responses["404"] = error(404)
    if route == "session/":
        responses["503"] = error(503)
    if (
        route == "tastings/"
        or method == "patch"
        or (method == "post" and route in ("teas/", "trash/empty/"))
    ):
        responses["400"] = error(400, "InvalidInput")
    if (method == "post" and route in ("tastings/", "trash/empty/")) or (
        route == SHARE and method == "patch"
    ):
        responses["415"] = error(415)
    if route == SHARE and method != "get":
        for code in (400, 409, 412, 428):
            if str(code) not in responses:
                responses[str(code)] = error(code)
    if method == "post" and route in ("tastings/", "trash/empty/"):
        responses["409"] = error(409)
    return responses


def describe(route, method, operation):
    responses = operation["responses"]
    responses.update(errors(route, method))
    if route == SHARE:
        responses["200"]["headers"] = {
            "ETag": {"required": True, "schema": {"type": "string"}}
        }
        if method != "get":
            operation["description"] = (
                "Supply exactly one proof. Use the current strong If-Match tag. "
                "Legacy v1 clients can still send X-Share-Revision. "
                "Wildcard and dual proofs are invalid."
            )
        if method == "patch":
            operation["requestBody"]["required"] = True
    if "201" in responses:
        responses["201"]["headers"] = {
            "Location": {"required": True, "schema": {"type": "string"}}
        }
    if method != "get":
        operation.setdefault("parameters", []).append(
            {
                "name": "X-CSRFToken",
                "in": "header",
                "required": True,
                "description": "Send the CSRF token with the session cookie.",
                "schema": {"type": "string"},
            }
        )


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


def resource_schemas(schemas):
    """Keep strict v2 inputs distinct from legacy partial updates."""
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
    schemas["Detail"] = {
        "type": "object",
        "required": ["detail"],
        "properties": {"detail": text},
        "additionalProperties": False,
    }
    # DRF emits field, non-field and indexed errors.
    schemas["ErrorFields"] = {
        "type": "object",
        "additionalProperties": reference("ErrorValue"),
    }
    schemas["ErrorValue"] = {
        "anyOf": [
            text,
            {"type": "array", "items": {"anyOf": [text, reference("ErrorFields")]}},
            reference("ErrorFields"),
        ]
    }
    schemas["InvalidInput"] = {
        "anyOf": [
            {"type": "array", "minItems": 1, "items": text},
            {
                "type": "object",
                "minProperties": 1,
                "additionalProperties": reference("ErrorValue"),
            },
        ]
    }
    children = {"type": "array", "items": reference("WheelNode")}
    schemas["WheelNode"] = {
        "type": "object",
        "properties": {
            "id": {"type": "string", "format": "uuid"},
            "kind": {"type": "string", "enum": ["leaf", "category"]},
            "color": text,
            "ring": text,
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
        wheel["required"] = sorted(wheel["properties"])
    for name in ("PublicResult", "PublicWheel", "PublicTea", "GroupData"):
        schemas[name]["additionalProperties"] = False
    proof = schemas["ConfirmationRequest"]
    proof["properties"]["entry_versions"].update(minProperties=1, maxProperties=100)
    proof["additionalProperties"] = False
    schemas["PatchedConsentRequest"].update(
        required=["include_notes"], additionalProperties=False
    )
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
    resource_schemas(schemas)
    schemas.update(media_components())
    for path, methods in result["paths"].items():
        if path.startswith("/api/v1/"):
            for method, operation in methods.items():
                describe(path.removeprefix("/api/v1/"), method, operation)
        elif path.startswith("/api/v2/"):
            for method, operation in methods.items():
                resource_headers(path.removeprefix("/api/v2/"), method, operation)
                describe_media(operation, schemas)
    return result


def problem_responses(*statuses):
    from .serializers import ProblemSerializer

    return {(code, "application/problem+json"): ProblemSerializer for code in statuses}
