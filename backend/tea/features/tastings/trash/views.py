from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework.response import Response
from rest_framework.views import APIView

from tea.common.pagination import CURSOR, page
from tea.common.serializers import INVALID, page_schema
from tea.features.tastings.serializers import TastingSummarySerializer

from .queries import trashed_tastings
from .serializers import PurgeConfirmationSerializer
from .services import (
    locked_move_candidates,
    purge_tastings,
    restore_tasting,
    trash_tasting,
)


class TrashListView(APIView):
    name = "Trash"

    @extend_schema(
        parameters=[CURSOR],
        responses={
            200: page_schema("TrashPage", TastingSummarySerializer),
            400: INVALID,
        },
    )
    def get(self, request):
        rows = trashed_tastings(request.user).select_related("tea__type")
        return page(
            request, rows, TastingSummarySerializer, order="-deleted_at", scope="trash"
        )


class TastingMoveView(APIView):
    name = "Move"
    restore = False

    @extend_schema(request=None, responses={204: None})
    def post(self, request, pk):
        with locked_move_candidates(request.user, restore=self.restore) as rows:
            tasting = get_object_or_404(rows, pk=pk)
            if self.restore:
                restore_tasting(tasting)
            else:
                trash_tasting(tasting)
        return Response(status=204)


class TrashPurgeView(APIView):
    name = "Empty"

    @extend_schema(
        request=PurgeConfirmationSerializer,
        responses={204: None, 400: OpenApiTypes.OBJECT},
    )
    def post(self, request):
        serializer = PurgeConfirmationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        purge_tastings(request.user, serializer.validated_data["ids"])
        return Response(status=204)
