from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from config.flag_keys import BROWSER_FLAGS, REQUIRED_BROWSER_FLAGS


class MembershipSerializer(serializers.Serializer):
    key = serializers.SlugField()
    name = serializers.CharField()
    benefits = serializers.ListField(child=serializers.CharField())
    ends_at = serializers.DateTimeField(allow_null=True)
    fallback = serializers.CharField(allow_null=True)


@extend_schema_serializer(component_name="Account")
class AccountSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    image = serializers.CharField(allow_null=True)
    premium_styles = serializers.BooleanField()
    membership = MembershipSerializer()
    role = serializers.ChoiceField(["admin", "member"])


class BrowserFlagsSerializer(serializers.Serializer):
    """Only these keys may be evaluated for the browser."""

    def get_fields(self):
        return {
            key: serializers.BooleanField(required=key in REQUIRED_BROWSER_FLAGS)
            for key in BROWSER_FLAGS
        }


@extend_schema_serializer(component_name="Session")
class SessionSerializer(serializers.Serializer):
    user = AccountSerializer(allow_null=True)
    csrf = serializers.CharField()
    feature_flags = BrowserFlagsSerializer(required=False)
