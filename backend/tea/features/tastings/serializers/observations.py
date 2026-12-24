"""Field declarations shared by observation inputs and results."""

from rest_framework import serializers

from ..fields import PositiveQuantityField, StrictIntegerField


class InfusionFieldsSerializer(serializers.Serializer):
    number = StrictIntegerField(min_value=1, max_value=20, required=False)
    temperature = PositiveQuantityField(required=False, allow_null=True)
    volume = PositiveQuantityField(required=False, allow_null=True)
    weight = PositiveQuantityField(required=False, allow_null=True)
    seconds = PositiveQuantityField(required=False, allow_null=True)


class ObservationFieldsSerializer(InfusionFieldsSerializer):
    picks = serializers.ListField(child=serializers.UUIDField(), allow_empty=False)
    intensities = serializers.DictField(
        required=False,
        child=StrictIntegerField(min_value=1, max_value=5),
        help_text=(
            "Optional outer aroma strengths (1–5) keyed by picked UUID in this group. "
            "Omit unset values."
        ),
    )
