from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers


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


@extend_schema_serializer(component_name="Confirmation")
class PurgeConfirmationSerializer(serializers.Serializer):
    ids = PurgeIDsField(
        child=serializers.IntegerField(min_value=1, max_value=2**63 - 1),
        allow_empty=False,
        min_length=1,
        max_length=100,
    )
