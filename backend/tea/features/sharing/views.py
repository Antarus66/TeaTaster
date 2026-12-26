from functools import partial
from uuid import UUID

from django.http import Http404
from django.shortcuts import get_object_or_404
from django.urls import reverse
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import OpenApiExample, OpenApiParameter, extend_schema
from rest_framework.exceptions import APIException, ParseError
from rest_framework.parsers import JSONParser
from rest_framework.permissions import AllowAny
from rest_framework.renderers import JSONRenderer
from rest_framework.response import Response
from rest_framework.views import APIView

from config.conditions import (
    conditional_response,
    require_current,
    require_match,
    strong_etag,
)
from config.contracts import problem_responses
from config.controls import controls, present, sharing
from config.views import V2APIView
from tea.features.tastings.services import locked_tastings

from .queries import get_shared_tasting, owner_tastings_with_grants
from .serializers import (
    NoteConsentSerializer,
    PublicTastingSerializer,
    ShareStateSerializer,
    SharingChangeSerializer,
    SharingStateSerializer,
)
from .services import (
    ShareConflictError,
    change_note_consent,
    issue_link,
    update_sharing,
    withdraw_link,
)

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


def _link_fields(link):
    return {
        "path": "/share/" + link.token if link else None,
        "include_notes": bool(link and link.include_notes),
    }


def _share_state(request, tasting, link):
    state = {**_link_fields(link), "revision": tasting.share_revision}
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


class GrantConflict(APIException):
    status_code = 409


def _sharing_response(request, tasting, link):
    state = {"enabled": link is not None, **_link_fields(link)}
    target = reverse("v2-sharing", args=[tasting.pk])
    return conditional_response(
        request,
        present(request, SharingStateSerializer(state).data, sharing, target),
        target=target,
        generation=tasting.share_revision,
    )


class SharingResourceView(V2APIView):
    problem_fields = {"enabled", "include_notes"}

    @extend_schema(
        operation_id="v2_sharing",
        responses={200: SharingStateSerializer, **problem_responses(403, 404, 406)},
    )
    def get(self, request, pk):
        tasting = get_object_or_404(owner_tastings_with_grants(request.user), pk=pk)
        return _sharing_response(request, tasting, getattr(tasting, "sharelink", None))

    @extend_schema(
        operation_id="v2_update_sharing",
        description=(
            "Send the observed sharing ETag with exactly one boolean. "
            "Enable first, then use the returned tag for note consent. "
            "On conflict, read sharing state and ask for a fresh decision."
        ),
        examples=[
            OpenApiExample("Enable", value={"enabled": True}, request_only=True),
            OpenApiExample(
                "Publish notes", value={"include_notes": True}, request_only=True
            ),
            OpenApiExample("Revoke", value={"enabled": False}, request_only=True),
        ],
        request=SharingChangeSerializer,
        responses={
            200: SharingStateSerializer,
            **problem_responses(400, 403, 404, 406, 409, 412, 415, 428),
        },
    )
    def patch(self, request, pk):
        with locked_tastings(request.user) as rows:
            tasting = get_object_or_404(rows, pk=pk)
            current = _sharing_response(
                request, tasting, getattr(tasting, "sharelink", None)
            )
            require_current(request, current)
            serializer = SharingChangeSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            try:
                link = update_sharing(
                    tasting, str(tasting.share_revision), serializer.validated_data
                )
            except ShareConflictError as error:
                raise GrantConflict from error
            return _sharing_response(request, tasting, link)


class PublicTastingResourceView(V2APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(
        operation_id="v2_public_tasting",
        auth=[],
        responses={200: PublicTastingSerializer, **problem_responses(404, 406)},
    )
    def get(self, request, token):
        row = get_shared_tasting(token)
        if not row:
            raise Http404
        return Response(
            present(request, PublicTastingSerializer(row).data, lambda _: controls())
        )
