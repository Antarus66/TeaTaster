from django.http import Http404
from django.shortcuts import get_object_or_404
from django.urls import reverse
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework.exceptions import APIException
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.conditions import (
    conditional_response,
    require_current,
)
from config.contracts import problem_responses
from config.controls import controls, present, sharing
from config.views import V2APIView
from tea.features.tastings.services import locked_tastings

from .queries import get_shared_tasting, owner_tastings_with_grants
from .serializers import (
    PublicTastingSerializer,
    SharingChangeSerializer,
    SharingStateSerializer,
)
from .services import (
    ShareConflictError,
    update_sharing,
)


def _link_fields(link):
    return {
        "path": "/share/" + link.token if link else None,
        "include_notes": bool(link and link.include_notes),
    }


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
