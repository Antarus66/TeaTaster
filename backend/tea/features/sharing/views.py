import hashlib
import re
from functools import partial
from uuid import UUID

from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.exceptions import APIException, ParseError
from rest_framework.parsers import JSONParser
from rest_framework.permissions import AllowAny
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response
from rest_framework.views import APIView

from tea.features.tastings.services import locked_tastings

from .queries import get_shared_tasting, owner_tastings_with_grants
from .serializers import (
    NoteConsentSerializer,
    PublicTastingSerializer,
    ShareStateSerializer,
)
from .services import ShareConflictError, change_note_consent, issue_link, withdraw_link

REVISION_HEADER = "X-Share-Revision"


PROOF_HEADERS = [
    OpenApiParameter(
        "If-Match",
        str,
        OpenApiParameter.HEADER,
        description="A strong tag from this resource. Supply exactly one header form.",
    ),
    OpenApiParameter(
        REVISION_HEADER,
        UUID,
        OpenApiParameter.HEADER,
        deprecated=True,
        description="Legacy v1 alternative to If-Match. Do not send both.",
    ),
]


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


def _reviewed_revision(request, tasting):
    condition = request.headers.get("If-Match")
    legacy = request.headers.get(REVISION_HEADER)
    if legacy is not None:
        if condition is not None or "," in legacy:
            raise ParseError("Supply exactly one version header")
        try:
            UUID(legacy)
        except ValueError as error:
            raise ParseError("Expected a revision UUID") from error
        return legacy
    current = _share_state(request, tasting, getattr(tasting, "sharelink", None))
    require_match(condition, current["ETag"])
    return str(tasting.share_revision)


def _share_state(request, tasting, link):
    state = {
        "path": "/share/" + link.token if link else None,
        "revision": tasting.share_revision,
        "include_notes": bool(link and link.include_notes),
    }
    data = ShareStateSerializer(state).data
    content = request.accepted_renderer.render(data, request.accepted_media_type)
    tag = strong_etag("share-v1", tasting.share_revision, content)
    return Response(data, headers={"ETag": tag})


@method_decorator(never_cache, name="dispatch")
class ShareManagementView(APIView):
    parser_classes = [JSONParser]
    name = "Share"
    renderer_classes = [JSONRenderer]

    @extend_schema(responses=ShareStateSerializer)
    def get(self, request, pk):
        tasting = get_object_or_404(owner_tastings_with_grants(request.user), pk=pk)
        return _share_state(request, tasting, getattr(tasting, "sharelink", None))

    @extend_schema(
        request=None,
        parameters=PROOF_HEADERS,
        responses={200: ShareStateSerializer, 409: None},
    )
    def post(self, request, pk):
        return self._change(request, pk, issue_link)

    @extend_schema(
        request=NoteConsentSerializer,
        parameters=PROOF_HEADERS,
        responses={200: ShareStateSerializer, 409: None},
    )
    def patch(self, request, pk):
        # Parse only after the service accepts the grant and revision.
        def read_consent():
            serializer = NoteConsentSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            return serializer.validated_data["include_notes"]

        update = partial(change_note_consent, read_consent=read_consent)
        return self._change(request, pk, update)

    @extend_schema(
        parameters=PROOF_HEADERS, responses={200: ShareStateSerializer, 409: None}
    )
    def delete(self, request, pk):
        return self._change(request, pk, withdraw_link)

    def _change(self, request, pk, operation):
        with locked_tastings(request.user) as rows:
            tasting = get_object_or_404(rows, pk=pk)
            try:
                revision = _reviewed_revision(request, tasting)
                link = operation(tasting, revision)
            except ShareConflictError:
                return Response({"detail": "Refresh sharing state"}, status=409)
            return _share_state(request, tasting, link)


@method_decorator(never_cache, name="dispatch")
class PublicTastingView(APIView):
    name = "Public"
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(responses=PublicTastingSerializer)
    def get(self, request, token):
        row = get_shared_tasting(token)
        if not row:
            return Response({"detail": "Unavailable"}, status=404)
        return Response(PublicTastingSerializer(row).data)
