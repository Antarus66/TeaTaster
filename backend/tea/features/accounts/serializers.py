from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers


@extend_schema_serializer(component_name="Account")
class AccountSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    image = serializers.CharField(allow_null=True)
    premium_styles = serializers.BooleanField()
    role = serializers.ChoiceField(["admin", "member"])


@extend_schema_serializer(component_name="Session")
class SessionSerializer(serializers.Serializer):
    user = AccountSerializer(allow_null=True)
    csrf = serializers.CharField()
