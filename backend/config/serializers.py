from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers


@extend_schema_serializer(component_name="Readiness")
class ReadinessSerializer(serializers.Serializer):
    ready = serializers.BooleanField()
