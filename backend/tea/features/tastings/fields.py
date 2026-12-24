import math

from rest_framework import serializers


class StrictIntegerField(serializers.IntegerField):
    def to_internal_value(self, data):
        if type(data) is not int:
            self.fail("invalid")
        return super().to_internal_value(data)


class PositiveQuantityField(serializers.FloatField):
    def to_internal_value(self, data):
        if type(data) not in (int, float) or not math.isfinite(data) or data <= 0:
            raise serializers.ValidationError("Expected a positive quantity.")
        return super().to_internal_value(data)
