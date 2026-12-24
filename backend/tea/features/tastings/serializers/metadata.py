from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin

from ..fields import PositiveQuantityField, StrictIntegerField


@extend_schema_serializer(component_name="Parameters")
class InfusionParametersSerializer(StrictFieldsMixin, serializers.Serializer):
    number = StrictIntegerField(min_value=1, max_value=20, required=False)
    temperature = PositiveQuantityField(required=False, allow_null=True)
    volume = PositiveQuantityField(required=False, allow_null=True)
    weight = PositiveQuantityField(required=False, allow_null=True)
    seconds = PositiveQuantityField(required=False, allow_null=True)


@extend_schema_serializer(component_name="Metadata")
class TastingMetadataSerializer(StrictFieldsMixin, serializers.Serializer):
    rating = StrictIntegerField(
        min_value=1, max_value=5, allow_null=True, required=False
    )
    notes = serializers.CharField(
        required=False, allow_blank=True, trim_whitespace=False, max_length=20000
    )
    groups = InfusionParametersSerializer(many=True, allow_empty=False, required=False)
