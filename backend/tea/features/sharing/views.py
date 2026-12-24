from functools import partial
from uuid import UUID

from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.permissions import AllowAny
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


def revision_header(required=True):
    return OpenApiParameter(
        REVISION_HEADER, UUID, OpenApiParameter.HEADER, required=required
    )


def _share_state(tasting, link):
    state = {
        "path": "/share/" + link.token if link else None,
        "revision": tasting.share_revision,
        "include_notes": bool(link and link.include_notes),
    }
    return Response(ShareStateSerializer(state).data)


@method_decorator(never_cache, name="dispatch")
class ShareManagementView(APIView):
    name = "Share"

    @extend_schema(responses=ShareStateSerializer)
    def get(self, request, pk):
        tasting = get_object_or_404(owner_tastings_with_grants(request.user), pk=pk)
        return _share_state(tasting, getattr(tasting, "sharelink", None))

    @extend_schema(
        request=None,
        parameters=[revision_header(False)],
        responses={200: ShareStateSerializer, 409: None},
    )
    def post(self, request, pk):
        return self._change(request, pk, issue_link)

    @extend_schema(
        request=NoteConsentSerializer,
        parameters=[revision_header()],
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
        parameters=[revision_header()], responses={200: ShareStateSerializer, 409: None}
    )
    def delete(self, request, pk):
        return self._change(request, pk, withdraw_link)

    def _change(self, request, pk, operation):
        with locked_tastings(request.user) as rows:
            tasting = get_object_or_404(rows, pk=pk)
            try:
                link = operation(tasting, request.headers.get(REVISION_HEADER))
            except ShareConflictError:
                return Response({"detail": "Refresh sharing state"}, status=409)
            return _share_state(tasting, link)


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
