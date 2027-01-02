from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin

from .models import SUPPORTED_BENEFITS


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
