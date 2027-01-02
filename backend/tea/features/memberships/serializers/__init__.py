from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin

from ..models import SUPPORTED_BENEFITS


class MembershipSerializer(serializers.Serializer):
    key = serializers.SlugField()
    name = serializers.CharField()
    benefits = serializers.ListField(child=serializers.CharField())
    ends_at = serializers.DateTimeField(allow_null=True)
    fallback = serializers.CharField(allow_null=True)


class PlanSerializer(serializers.Serializer):
    key = serializers.SlugField()
    name = serializers.CharField(max_length=100)
    priority = serializers.IntegerField(min_value=0)
    benefits = serializers.ListField(child=serializers.CharField(), max_length=50)
    is_active = serializers.BooleanField()


class MatrixSerializer(serializers.Serializer):
    features = serializers.ListField(child=serializers.CharField(), max_length=50)
    plans = PlanSerializer(many=True, max_length=100)


class MatrixPlanInput(StrictFieldsMixin, serializers.Serializer):
    key = serializers.SlugField()
    benefits = serializers.ListField(child=serializers.CharField(), max_length=50)

    def validate_benefits(self, value):
        if len(set(value)) != len(value) or set(value) - SUPPORTED_BENEFITS:
            raise serializers.ValidationError("Choose supported benefits once each.")
        return value


class MatrixInput(StrictFieldsMixin, serializers.Serializer):
    plans = MatrixPlanInput(many=True, max_length=100, allow_empty=False)

    def validate_plans(self, value):
        keys = [item["key"] for item in value]
        if len(keys) != len(set(keys)):
            raise serializers.ValidationError("Choose each plan once.")
        return value


class PlanInput(StrictFieldsMixin, serializers.Serializer):
    key = serializers.SlugField(max_length=50)
    name = serializers.CharField(max_length=100)
    priority = serializers.IntegerField(min_value=0)
    benefits = serializers.ListField(child=serializers.CharField(), max_length=50)
    is_active = serializers.BooleanField()

    def validate_benefits(self, value):
        if len(set(value)) != len(value) or set(value) - SUPPORTED_BENEFITS:
            raise serializers.ValidationError("Choose supported benefits once each.")
        return value


class PlanUpdateInput(StrictFieldsMixin, serializers.Serializer):
    name = serializers.CharField(max_length=100, required=False)
    priority = serializers.IntegerField(min_value=0, required=False)
    is_active = serializers.BooleanField(required=False)


class GrantSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    identity = serializers.UUIDField(source="identity_id")
    member = serializers.CharField(source="identity.user.username")
    plan = serializers.SlugField(source="plan.key")
    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(allow_null=True)
    revoked_at = serializers.DateTimeField(allow_null=True)
    created_at = serializers.DateTimeField()
    version = serializers.IntegerField()
    reason = serializers.CharField(allow_blank=True)


class GrantPageSerializer(serializers.Serializer):
    results = GrantSerializer(many=True)
    total = serializers.IntegerField()
    page = serializers.IntegerField()
    page_size = serializers.IntegerField()


class GrantInput(StrictFieldsMixin, serializers.Serializer):
    identity = serializers.UUIDField()
    plan = serializers.SlugField()
    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(allow_null=True)
    operation_id = serializers.UUIDField()
    reason = serializers.CharField(max_length=1000, allow_blank=True, required=False)

    def validate(self, attrs):
        if attrs["ends_at"] and attrs["ends_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError("End must follow start.")
        return attrs


class GrantReplaceInput(StrictFieldsMixin, serializers.Serializer):
    plan = serializers.SlugField()
    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(allow_null=True)
    operation_id = serializers.UUIDField()
    reason = serializers.CharField(max_length=1000, allow_blank=True, required=False)

    def validate(self, attrs):
        if attrs["ends_at"] and attrs["ends_at"] <= attrs["starts_at"]:
            raise serializers.ValidationError("End must follow start.")
        return attrs


class MemberSearchItemSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField(allow_blank=True)


class MemberSearchSerializer(serializers.Serializer):
    results = MemberSearchItemSerializer(many=True, max_length=50)
    has_more = serializers.BooleanField()
