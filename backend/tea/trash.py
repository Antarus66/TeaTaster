from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.timezone import now
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from .identity import owned
from .models import Tasting
from .tastings import Summary


class Trash(APIView):
    @extend_schema(responses=Summary(many=True))
    def get(self, request):
        rows = (
            owned(request, Tasting.objects.exclude(deleted_at=None))
            .select_related("tea__type")
            .order_by("-deleted_at")
        )
        return Response(Summary(rows, many=True).data)


class Move(APIView):
    restore = False

    @extend_schema(request=None, responses={204: None})
    @transaction.atomic
    def post(self, request, pk):
        row = get_object_or_404(
            owned(request, Tasting.objects.select_for_update()),
            pk=pk,
            deleted_at__isnull=not self.restore,
        )
        row.deleted_at = None if self.restore else now()
        row.save(update_fields=["deleted_at"])
        return Response(status=204)


class Confirmation(serializers.Serializer):
    ids = serializers.ListField(
        child=serializers.IntegerField(min_value=1), allow_empty=False
    )


class Empty(APIView):
    @extend_schema(request=Confirmation, responses={204: None})
    @transaction.atomic
    def post(self, request):
        data = Confirmation(data=request.data)
        data.is_valid(raise_exception=True)
        rows = owned(
            request,
            Tasting.objects.filter(
                pk__in=data.validated_data["ids"], deleted_at__isnull=False
            ),
        )
        ids = list(rows.select_for_update().order_by("pk").values_list("pk", flat=True))
        rows.filter(pk__in=ids).delete()
        return Response(status=204)
