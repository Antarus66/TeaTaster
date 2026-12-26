from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers


@extend_schema_serializer(component_name="Readiness")
class ReadinessSerializer(serializers.Serializer):
    ready = serializers.BooleanField()


@extend_schema_serializer(component_name="FieldProblem")
class FieldProblemSerializer(serializers.Serializer):
    pointer = serializers.CharField(allow_blank=True)
    code = serializers.RegexField(r"^[a-z][a-z0-9_-]*$")


@extend_schema_serializer(component_name="Problem")
class ProblemSerializer(serializers.Serializer):
    type = serializers.RegexField(r"^urn:tea-taster:problem:[a-z0-9-]+$")
    title = serializers.CharField(min_length=1)
    status = serializers.IntegerField(min_value=400, max_value=599)
    detail = serializers.CharField(min_length=1)
    errors = FieldProblemSerializer(many=True, required=False)
