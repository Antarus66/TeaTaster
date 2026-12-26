from django.shortcuts import get_object_or_404
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema, inline_serializer
from rest_framework import serializers
from rest_framework.parsers import JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from tea.common.pagination import CURSOR, page
from tea.common.serializers import INVALID, page_schema

from .queries import trashed_tastings
from .serializers import PurgeConfirmationSerializer, TrashEntrySerializer
from .services import (
    StaleEntryError,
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
            200: page_schema("TrashPage", TrashEntrySerializer),
            400: INVALID,
        },
    )
    def get(self, request):
        rows = trashed_tastings(request.user).select_related("tea__type")
        return page(
            request, rows, TrashEntrySerializer, order="-deleted_at", scope="trash"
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
    parser_classes = [JSONParser]
    name = "Empty"

    @extend_schema(
        request=PurgeConfirmationSerializer,
        responses={
            204: None,
            400: OpenApiTypes.OBJECT,
            409: inline_serializer(
                "StaleEntry", fields={"detail": serializers.CharField()}
            ),
        },
    )
    def post(self, request):
        serializer = PurgeConfirmationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            purge_tastings(request.user, **serializer.validated_data)
        except StaleEntryError:
            return Response(
                {"detail": "Trash entry changed. Review trash again."}, status=409
            )
        return Response(status=204)
