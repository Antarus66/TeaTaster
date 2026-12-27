"""Reviewed v2 product matrix, independent of routing and generation."""

from dataclasses import dataclass

PREFIX = "/api/v2/"
JSON = "application/json"
VENDOR = "application/vnd.tea-taster+json"
PROBLEM = "application/problem+json"
DETAIL = (200, 403, 404)
UPDATE = (*DETAIL, 400, 412, 415, 428)
PAGE = (200, 400, 403)
SAVE = (400, 403, 409, 415)


@dataclass(frozen=True)
class Resource:
    route: str
    name: str
    methods: dict

    @property
    def path(self):
        return PREFIX + self.route

    def django(self):
        pattern = self.path[1:].replace("{id}", "<int:pk>")
        pattern = pattern.replace("{token}", "<str:token>")
        params = [field for field in ("pk", "token") if f":{field}>" in pattern]
        return [pattern, "v2-" + self.name, params]


RESOURCES = (
    Resource("session/", "session", {"get": (200, 503), "delete": (204, 400, 403)}),
    Resource("tea-types/", "tea-types", {"get": (200, 403)}),
    Resource("teas/", "teas", {"get": PAGE, "post": (201, 400, 403, 415)}),
    Resource("teas/{id}/", "tea-detail", {"get": DETAIL, "patch": UPDATE}),
    Resource("tastings/", "tastings", {"get": PAGE, "post": (200, 201, *SAVE)}),
    Resource("tastings/{id}/", "tasting-detail", {"get": DETAIL, "patch": UPDATE}),
    Resource(
        "tastings/{id}/sharing/", "sharing", {"get": DETAIL, "patch": (*UPDATE, 409)}
    ),
    Resource("public/tastings/{token}/", "public-tasting", {"get": (200, 404)}),
    Resource("tastings/{id}/state/", "state", {"get": DETAIL, "patch": UPDATE}),
    Resource("trash/", "trash", {"get": PAGE}),
    Resource("trash/purges/", "purges", {"post": (204, *SAVE)}),
)


def response_keys():
    """Include application and negotiation outcomes."""
    return {
        (method, item.path): {
            str(code): None if code == 204 else JSON if code < 400 else PROBLEM
            for code in (*statuses, 406)
        }
        for item in RESOURCES
        for method, statuses in item.methods.items()
    }


def media_set(media):
    if media == JSON:
        return {JSON, VENDOR}
    return {media} if media else set()


def check_resource(method, path, operation):
    expected = response_keys()[method, path]
    responses = operation["responses"]
    if set(responses) != expected.keys():
        return "response status"
    for status, media in expected.items():
        response = responses[status]
        if set(response.get("content", {})) != media_set(media):
            return "response media"
        if "Vary" not in response.get("headers", {}):
            return "response variance"
        if (
            status == "201"
            and path.endswith("/teas/")
            and "ETag" not in response["headers"]
        ):
            return "creation validator"
        if status == "201" and "Location" not in response.get("headers", {}):
            return "creation target"
        if status == "200" and "{id}" in path:
            if "ETag" not in response.get("headers", {}):
                return "target validator"
    return check_inputs(method, path, operation)


def check_inputs(method, path, operation):
    parameters = {param["name"] for param in operation.get("parameters", [])}
    if method != "get" and "X-CSRFToken" not in parameters:
        return "CSRF"
    if method == "patch" and "If-Match" not in parameters:
        return "condition"
    if method in ("patch", "post"):
        body = operation.get("requestBody", {})
        if not body.get("required") or list(body["content"]) != [JSON]:
            return "JSON input"
    if "{id}" in path and "id" not in parameters:
        return "resource identifier"
    if "{token}" in path and "token" not in parameters:
        return "public token"
    return None


def expected_methods():
    """Use the declared matrix, independently of Django discovery."""
    methods = {
        "v2-current-wheel": ["GET", "HEAD", "OPTIONS"],
        "v2-pinned-wheel": ["GET", "HEAD", "OPTIONS"],
    }
    for item in RESOURCES:
        allowed = [verb.upper() for verb in item.methods] + ["OPTIONS"]
        if "GET" in allowed:
            allowed.append("HEAD")
        methods["v2-" + item.name] = sorted(allowed)
    return {
        name: [
            200,
            allowed,
            JSON if "PATCH" in allowed else None,
            405,
            PROBLEM,
            None,
            {
                "type": "urn:tea-taster:problem:method-not-allowed",
                "status": 405,
                "title": "Method Not Allowed",
                "detail": "Use a supported request method.",
            },
            True,
        ]
        for name, allowed in methods.items()
    }
