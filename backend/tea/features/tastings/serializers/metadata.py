from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin

from ..fields import StrictIntegerField
from .observations import InfusionFieldsSerializer


@extend_schema_serializer(component_name="Parameters")
class InfusionParametersSerializer(StrictFieldsMixin, InfusionFieldsSerializer):
    pass


@extend_schema_serializer(component_name="Metadata")
class TastingMetadataSerializer(StrictFieldsMixin, serializers.Serializer):
    rating = StrictIntegerField(
        min_value=1, max_value=5, allow_null=True, required=False
    )
    notes = serializers.CharField(
        required=False, allow_blank=True, trim_whitespace=False, max_length=20000
    )
    groups = InfusionParametersSerializer(many=True, allow_empty=False, required=False)
