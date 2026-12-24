from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin
from tea.models import Tea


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
