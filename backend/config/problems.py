"""Render v2 errors from fixed, non-sensitive descriptions."""

from http import HTTPStatus

from django.http import JsonResponse
from rest_framework.exceptions import ValidationError

PROBLEM_MEDIA = "application/problem+json"
PROBLEMS = {
    400: ("invalid-input", "Check the submitted data."),
    403: ("forbidden", "Access to this resource is denied."),
    404: ("not-found", "The requested resource is unavailable."),
    405: ("method-not-allowed", "Use a supported request method."),
    406: ("not-acceptable", "Request application/json."),
    409: ("conflict", "Refresh the resource before continuing."),
    412: ("precondition-failed", "The supplied version did not match."),
    415: ("unsupported-media-type", "Send application/json."),
    428: ("precondition-required", "Supply the current version."),
    429: ("too-many-requests", "Wait before making another request."),
    500: ("internal-error", "The request could not be completed."),
    503: ("unavailable", "The service is temporarily unavailable."),
}
FIELD_CODES = {
    "blank",
    "invalid",
    "max_length",
    "max_value",
    "min_length",
    "min_value",
    "null",
    "required",
}


def field_errors(error, fields):
    """Only expose declared field names and known validation codes."""
    if not isinstance(error, ValidationError) or not isinstance(error.detail, dict):
        return []
    issues = []
    for name in sorted(fields):
        messages = error.detail.get(name)
        if not isinstance(messages, list):
            continue
        pointer = "/" + name.replace("~", "~0").replace("/", "~1")
        for message in messages:
            code = getattr(message, "code", "invalid")
            issues.append(
                {"pointer": pointer, "code": code if code in FIELD_CODES else "invalid"}
            )
    return issues


def problem(status, error=None, fields=()):
    kind, detail = PROBLEMS.get(status, ("request-failed", "The request failed."))
    if status == 409 and getattr(error, "problem_type", None) == "draft-conflict":
        kind, detail = "draft-conflict", "The draft was saved with different content."
    try:
        title = HTTPStatus(status).phrase
    except ValueError:
        title = "Request Failed"
    data = {
        "type": "urn:tea-taster:problem:" + kind,
        "title": title,
        "status": status,
        "detail": detail,
    }
    if issues := field_errors(error, fields):
        data["errors"] = issues
    return data


def normalize_error(response):
    """Replace routing, middleware and plain error bodies safely."""
    if response.status_code < 400 or getattr(response, "v2_problem", False):
        return response
    replacement = JsonResponse(
        problem(response.status_code),
        status=response.status_code,
        content_type=PROBLEM_MEDIA,
    )
    for name in (
        "Allow",
        "Accept-Patch",
        "Retry-After",
        "Vary",
        "Referrer-Policy",
        "X-Content-Type-Options",
        "X-Frame-Options",
        "Cross-Origin-Opener-Policy",
        "Strict-Transport-Security",
    ):
        if name in response:
            replacement[name] = response[name]
    replacement["Content-Length"] = str(len(replacement.content))
    return replacement
