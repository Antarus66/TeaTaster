from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.models import WheelVersion


@extend_schema_serializer(component_name="Wheel")
class WheelSerializer(serializers.ModelSerializer):
    class Meta:
        model = WheelVersion
        fields = ("id", "published", "revision", "root")
