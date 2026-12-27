from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin
from tea.features.tastings.serializers import TastingSummarySerializer

PURGE_LIMIT = 100


@extend_schema_serializer(component_name="TastingState")
class TastingStateSerializer(StrictFieldsMixin, serializers.Serializer):
    state = serializers.ChoiceField(choices=["active", "trashed"])


@extend_schema_serializer(component_name="TrashEntry")
class TrashEntrySerializer(TastingSummarySerializer):
    entry_version = serializers.UUIDField(read_only=True)

    class Meta(TastingSummarySerializer.Meta):
        fields = TastingSummarySerializer.Meta.fields + ("entry_version",)


class PurgeIDsField(serializers.ListField):
    def to_internal_value(self, data):
        # Reject oversized input before DRF checks the elements.
        if isinstance(data, list):
            if len(data) > self.max_length:
                raise serializers.ValidationError(
                    f"At most {self.max_length} IDs are allowed."
                )
            if any(type(pk) is not int for pk in data):
                raise serializers.ValidationError("Expected integer IDs.")
        return super().to_internal_value(data)


class EntryVersionsField(serializers.DictField):
    def get_value(self, dictionary):
        # Report invalid IDs first when an old client omits the map.
        return dictionary.get(self.field_name, {})

    def to_internal_value(self, data):
        if not isinstance(data, dict) or len(data) > PURGE_LIMIT:
            raise serializers.ValidationError("Expected a bounded version map.")
        if any(
            not isinstance(value, str) or len(value) != 36 for value in data.values()
        ):
            raise serializers.ValidationError("Expected UUID versions.")
        try:
            versions = super().to_internal_value(data)
        except serializers.ValidationError as error:
            raise serializers.ValidationError("Expected UUID versions.") from error
        if any(str(version) != data[key].lower() for key, version in versions.items()):
            raise serializers.ValidationError("Expected UUID versions.")
        return versions


@extend_schema_serializer(component_name="Confirmation")
class PurgeConfirmationSerializer(StrictFieldsMixin, serializers.Serializer):
    ids = PurgeIDsField(
        child=serializers.IntegerField(min_value=1, max_value=2**63 - 1),
        allow_empty=False,
        min_length=1,
        max_length=PURGE_LIMIT,
    )
    entry_versions = EntryVersionsField(child=serializers.UUIDField())

    def validate(self, data):
        if set(data["entry_versions"]) != {str(pk) for pk in data["ids"]}:
            raise serializers.ValidationError(
                {"entry_versions": ["Expected a version for each distinct ID."]}
            )
        return data
