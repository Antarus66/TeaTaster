from django.shortcuts import get_object_or_404
from django.views.decorators.cache import never_cache
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import Head, WheelVersion


class Wheel(serializers.ModelSerializer):
    class Meta:
        model = WheelVersion
        fields = ("id", "published", "revision", "root")


example = OpenApiExample(
    "Published wheel",
    value={
        "id": 1,
        "published": "2026-01-01T10:00:00Z",
        "revision": 1,
        "root": {
            "color": "white",
            "children": [
                {
                    "kind": "leaf",
                    "en": "Tea",
                    "ua": "Чай",
                    "color": "#de9982",
                    "id": "6378393b-aaa4-42a8-93c0-020c49f57962",
                }
            ],
        },
    },
)


@extend_schema(responses=Wheel, examples=[example], auth=[])
@never_cache
@api_view(["GET"])
@permission_classes([AllowAny])
def wheel(request, pk=None):
    if pk is None:
        pk = get_object_or_404(Head, pk=1).current_id
    return Response(Wheel(get_object_or_404(WheelVersion, pk=pk)).data)
