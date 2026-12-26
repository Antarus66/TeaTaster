from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin
from tea.features.collection.models import Tea
from tea.features.tastings.models import Tasting
from tea.features.tastings.serializers import ObservationGroupSerializer
from tea.features.wheels.models import WheelVersion


@extend_schema_serializer(component_name="LinkData")
class ShareStateSerializer(serializers.Serializer):
    path = serializers.CharField(allow_null=True)
    revision = serializers.UUIDField()
    include_notes = serializers.BooleanField()


@extend_schema_serializer(component_name="Consent")
class NoteConsentSerializer(StrictFieldsMixin, serializers.Serializer):
    include_notes = serializers.BooleanField()

    def to_internal_value(self, data):
        if not isinstance(data, dict) or type(data.get("include_notes")) is not bool:
            raise serializers.ValidationError({"include_notes": "Expected a boolean"})
        return super().to_internal_value(data)


class SharingStateSerializer(serializers.Serializer):
    enabled = serializers.BooleanField()
    include_notes = serializers.BooleanField()
    path = serializers.CharField(allow_null=True)


class SharingChangeSerializer(StrictFieldsMixin, serializers.Serializer):
    enabled = serializers.BooleanField(required=False)
    include_notes = serializers.BooleanField(required=False)

    def to_internal_value(self, data):
        if not isinstance(data, dict) or len(data) != 1:
            raise serializers.ValidationError({"detail": "Expected one sharing change"})
        field, value = next(iter(data.items()))
        if field in self.fields and type(value) is not bool:
            raise serializers.ValidationError({field: ["Expected a boolean"]})
        return super().to_internal_value(data)


@extend_schema_serializer(component_name="PublicTea")
class PublicTeaSerializer(serializers.ModelSerializer):
    type_name = serializers.CharField(source="type.name")

    class Meta:
        model = Tea
        fields = ("name", "type_name", "producer", "year")


@extend_schema_serializer(component_name="PublicWheel")
class PublicWheelSerializer(serializers.ModelSerializer):
    root = serializers.JSONField(source="display_root")

    class Meta:
        model = WheelVersion
        fields = ("revision", "root")


@extend_schema_serializer(component_name="PublicResult")
class PublicTastingSerializer(serializers.ModelSerializer):
    notes = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    tea = PublicTeaSerializer()
    wheel = PublicWheelSerializer(source="display_wheel")
    groups = ObservationGroupSerializer(many=True)

    class Meta:
        model = Tasting
        fields = ("tea", "started_at", "rating", "notes", "tracking", "groups", "wheel")

    def to_representation(self, instance):
        data = super().to_representation(instance)
        if not instance.sharelink.include_notes:
            data.pop("notes", None)
        return data
