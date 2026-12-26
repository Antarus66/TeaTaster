from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from .models import WheelVersion
from .types import LANGUAGES, V1_REQUIRED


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


@extend_schema_serializer(component_name="Wheel")
class WheelSerializer(serializers.ModelSerializer):
    root = serializers.JSONField(source="display_root")

    class Meta:
        model = WheelVersion
        fields = ("id", "published", "revision", "root")
