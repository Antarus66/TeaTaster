from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin

from .models import Tea, TeaType
from .services import lock_tea_type, update_tea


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
        try:
            return update_tea(instance, validated_data)
        except TeaType.DoesNotExist as error:
            raise serializers.ValidationError({"type": ["Unknown tea type"]}) from error


def parse_tea(data, *, partial=False):
    """Resolve the selected type under the resource write lock."""
    if isinstance(data, dict) and "type" in data and type(data["type"]) is not int:
        raise serializers.ValidationError({"type": ["Expected an integer ID"]})
    if partial and isinstance(data, dict):
        if not data:
            raise serializers.ValidationError("Expected at least one change")
        if "archive" in data and type(data["archive"]) is not bool:
            raise serializers.ValidationError({"archive": ["Expected a boolean"]})
    serializer_class = TeaUpdateSerializer if partial else TeaSerializer
    serializer = serializer_class(data=data, partial=partial)
    # Replace DRF's unlocked foreign-key lookup with a shared lock.
    serializer.fields["type"] = serializers.IntegerField(
        min_value=1, max_value=2**63 - 1
    )
    serializer.is_valid(raise_exception=True)
    fields = serializer.validated_data
    if "type" in fields:
        try:
            fields["type"] = lock_tea_type(fields["type"])
        except TeaType.DoesNotExist as error:
            raise serializers.ValidationError({"type": ["Unknown tea type"]}) from error
    return fields
