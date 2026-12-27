"""Strong validators for the selected HTTP representation.

Adapters own the transaction, access check and lock order. Lock owner
before tasting rows in ID order for purge, owner before tea for save,
or active tasting before its tea and type for corrections. A grant or
state change locks the tasting. Keep those locks through comparison,
mutation and rendering. Never lock the owner after a dependent row.
"""

import hashlib
import json
import re

from rest_framework.exceptions import APIException, ParseError
from rest_framework.response import Response


class PreconditionRequired(APIException):
    status_code = 428
    default_detail = "Supply the current version"


class PreconditionFailed(APIException):
    status_code = 412
    default_detail = "Refresh the current version"


def strong_etag(version, revision, content):
    digest = hashlib.sha256(f"{version}:{revision}:".encode() + content)
    return f'"{digest.hexdigest()}"'


# Opaque tags may contain commas. Only split between complete tags.
ENTITY_TAG = re.compile(r'(?:W/)?"[\x21\x23-\x7e\x80-\xff]*"')


def require_match(value, current):
    """Check all tag syntax before accepting any strong match."""
    if value is None:
        raise PreconditionRequired
    matched = False
    position = 0
    while position < len(value):
        if value[position] in " \t,":
            position += 1
            continue
        tag = ENTITY_TAG.match(value, position)
        if not tag:
            raise ParseError("Expected specific entity tags")
        matched |= tag.group() == current
        position = tag.end()
        while position < len(value) and value[position] in " \t":
            position += 1
        if position < len(value) and value[position] != ",":
            raise ParseError("Expected comma between entity tags")
    if not value.strip(" \t,"):
        raise ParseError("Expected specific entity tags")
    if not matched:
        raise PreconditionFailed


def reject_legacy(request):
    if "X-Share-Revision" in request.headers:
        raise ParseError


def representation_tag(request, data, target, generation):
    """Bind the negotiated bytes to the target and its generation."""
    renderer = request.accepted_renderer
    content = renderer.render(data, request.accepted_media_type)
    identity = json.dumps([str(target), renderer.media_type, str(generation)])
    return strong_etag("v2", identity, content)


def conditional_response(request, data, *, target, generation="", status=200):
    tag = representation_tag(request, data, target, generation)
    return Response(
        data,
        status=status,
        headers={"ETag": tag, "Cache-Control": "private, no-store, no-transform"},
    )


def require_current(request, response):
    """Check only after locking and resolving the caller's resource."""
    reject_legacy(request)
    require_match(request.headers.get("If-Match"), response["ETag"])
