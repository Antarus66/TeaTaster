from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from .models import WheelVersion
from .types import LANGUAGES, PREMIUM_STYLES, V1_REQUIRED


@extend_schema_serializer(component_name="Choice")
class AromaChoiceSerializer(serializers.Serializer):
    id = serializers.UUIDField()

    def get_fields(self):
        fields = super().get_fields()
        for code in LANGUAGES:
            # Keep the v1 contract for old installations.
            fields[code] = (
                serializers.CharField()
                if code in V1_REQUIRED
                else serializers.CharField(max_length=100, required=False)
            )
        return fields


class WheelEditionSerializer(serializers.Serializer):
    key = serializers.SlugField(max_length=50)
    name = serializers.CharField(max_length=100)
    style = serializers.CharField(max_length=20)
    artwork_version = serializers.IntegerField(min_value=1)
    composition = serializers.ChoiceField(
        choices=("TeaWheel", "TeaRoom"), required=False
    )
    premium = serializers.BooleanField(required=False)


class WheelOptionSerializer(WheelEditionSerializer):
    id = serializers.IntegerField(min_value=1)


@extend_schema_serializer(component_name="Wheel")
class WheelSerializer(serializers.ModelSerializer):
    root = serializers.JSONField(source="display_root")
    edition = WheelEditionSerializer(source="display_edition", required=False)
    alternatives = WheelOptionSerializer(many=True, required=False)
    premium_order = serializers.ListField(
        child=serializers.CharField(max_length=50), required=False
    )
    previews = serializers.ListField(
        child=serializers.ChoiceField(choices=PREMIUM_STYLES), required=False
    )

    class Meta:
        model = WheelVersion
        fields = (
            "id",
            "published",
            "revision",
            "root",
            "edition",
            "alternatives",
            "previews",
            "premium_order",
        )
