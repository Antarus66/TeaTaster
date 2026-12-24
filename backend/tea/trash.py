import uuid

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.timezone import now
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .common.pagination import CURSOR, page
from .common.permissions import filter_by_owner
from .common.serializers import INVALID, page_schema
from .features.tastings.serializers import TastingSummarySerializer
from .models import ShareLink, Tasting


class Trash(APIView):
    @extend_schema(
        parameters=[CURSOR],
        responses={
            200: page_schema("TrashPage", TastingSummarySerializer),
            400: INVALID,
        },
    )
    def get(self, request):
        rows = filter_by_owner(
            request.user, Tasting.objects.exclude(deleted_at=None)
        ).select_related("tea__type")
        return page(
            request, rows, TastingSummarySerializer, order="-deleted_at", scope="trash"
        )


class Move(APIView):
    restore = False

    @extend_schema(request=None, responses={204: None})
    @transaction.atomic
    def post(self, request, pk):
        row = get_object_or_404(
            filter_by_owner(request.user, Tasting.objects.select_for_update()),
            pk=pk,
            deleted_at__isnull=not self.restore,
        )
        row.deleted_at = None if self.restore else now()
        if not self.restore:
            ShareLink.objects.filter(tasting=row).delete()
            row.share_revision = uuid.uuid4()
        row.save(update_fields=["deleted_at", "share_revision"])
        return Response(status=204)


class PurgeIDs(serializers.ListField):
    def to_internal_value(self, data):
        # Reject oversized input before DRF checks the elements.
        if isinstance(data, list):
            if len(data) > self.max_length:
                raise serializers.ValidationError(
                    f"At most {self.max_length} IDs are allowed."
                )
            if any(type(pk) is not int for pk in data):
                raise serializers.ValidationError("Expected integer IDs.")
        return super().to_internal_value(data)


class Confirmation(serializers.Serializer):
    ids = PurgeIDs(
        child=serializers.IntegerField(min_value=1, max_value=2**63 - 1),
        allow_empty=False,
        min_length=1,
        max_length=100,
    )


class Empty(APIView):
    @extend_schema(
        request=Confirmation, responses={204: None, 400: OpenApiTypes.OBJECT}
    )
    @transaction.atomic
    def post(self, request):
        data = Confirmation(data=request.data)
        data.is_valid(raise_exception=True)
        rows = filter_by_owner(
            request.user,
            Tasting.objects.filter(
                pk__in=data.validated_data["ids"], deleted_at__isnull=False
            ),
        )
        ids = list(rows.select_for_update().order_by("pk").values_list("pk", flat=True))
        rows.filter(pk__in=ids).delete()
        return Response(status=204)
