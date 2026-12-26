from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin

from .models import Tea, TeaType
from .services import update_tea


@extend_schema_serializer(component_name="TypeData")
class TeaTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeaType
        fields = ("id", "name")


@extend_schema_serializer(component_name="TeaFields")
class TeaSerializer(StrictFieldsMixin, serializers.ModelSerializer):
    year = serializers.IntegerField(
        min_value=1, max_value=9999, required=False, allow_null=True
    )
    type_name = serializers.CharField(source="type.name", read_only=True)

    class Meta:
        model = Tea
        fields = ("id", "type", "type_name", "name", "producer", "year", "archived_at")
        read_only_fields = ("id", "archived_at")


@extend_schema_serializer(component_name="TeaUpdate")
class TeaUpdateSerializer(TeaSerializer):
    archive = serializers.BooleanField(write_only=True, required=False)

    class Meta(TeaSerializer.Meta):
        fields = TeaSerializer.Meta.fields + ("archive",)

    def update(self, instance, validated_data):
        return update_tea(instance, validated_data)


def parse_tea_patch(data):
    """Check JSON field types before DRF converts v1 form values."""
    if isinstance(data, dict):
        if not data:
            raise serializers.ValidationError("Expected at least one change")
        if "archive" in data and type(data["archive"]) is not bool:
            raise serializers.ValidationError({"archive": ["Expected a boolean"]})
    serializer = TeaUpdateSerializer(data=data, partial=True)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data
