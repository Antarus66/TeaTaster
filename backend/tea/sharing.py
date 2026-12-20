from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils.decorators import method_decorator
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import extend_schema
from rest_framework import serializers as s
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ShareLink, Tasting, Tea, WheelVersion
from .tastings import GroupData, active


class LinkData(s.Serializer):
    path = s.CharField()


@method_decorator(never_cache, name="dispatch")
class Share(APIView):
    @extend_schema(request=None, responses=LinkData)
    @transaction.atomic
    def post(self, request, pk):
        row = get_object_or_404(active(request).select_for_update(), pk=pk)
        link, _ = ShareLink.objects.get_or_create(tasting=row)
        return Response({"path": "/share/" + link.token})


class PublicTea(s.ModelSerializer):
    type_name = s.CharField(source="type.name")

    class Meta:
        model = Tea
        fields = ("name", "type_name", "producer", "year")


class PublicWheel(s.ModelSerializer):
    class Meta:
        model = WheelVersion
        fields = ("revision", "root")


class PublicResult(s.ModelSerializer):
    tea = PublicTea()
    wheel = PublicWheel()
    groups = GroupData(many=True)

    class Meta:
        model = Tasting
        fields = ("tea", "started_at", "rating", "notes", "tracking", "groups", "wheel")


@method_decorator(never_cache, name="dispatch")
class Public(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    @extend_schema(responses=PublicResult)
    def get(self, request, token):
        row = (
            Tasting.objects.filter(sharelink__token=token, deleted_at=None)
            .select_related("tea__type", "wheel")
            .prefetch_related("groups__picks")
            .first()
        )
        if not row:
            return Response({"detail": "Unavailable"}, status=404)
        return Response(PublicResult(row).data)
