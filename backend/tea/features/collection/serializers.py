from django.utils import timezone
from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin
from tea.models import Tea, TeaType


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
        if "archive" in validated_data:
            validated_data["archived_at"] = (
                timezone.now() if validated_data.pop("archive") else None
            )
        return super().update(instance, validated_data)
