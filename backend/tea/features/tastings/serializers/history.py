from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from .detail import TastingSummarySerializer


class TimelineFiltersSerializer(serializers.Serializer):
    name = serializers.CharField(required=False)
    producer = serializers.CharField(required=False)
    type = serializers.IntegerField(required=False, min_value=1)
    rating = serializers.IntegerField(required=False, min_value=1, max_value=5)
    aroma = serializers.UUIDField(required=False)
    start = serializers.DateField(required=False)
    end = serializers.DateField(required=False)
    zone = serializers.CharField(default="UTC")
    page = serializers.IntegerField(min_value=1, required=False)


@extend_schema_serializer(component_name="Choice")
class AromaChoiceSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    en = serializers.CharField()
    ua = serializers.CharField()


@extend_schema_serializer(component_name="CardChoice")
class CardChoiceSerializer(AromaChoiceSerializer):
    color = serializers.CharField()


@extend_schema_serializer(component_name="Card")
class TastingCardSerializer(TastingSummarySerializer):
    choices = CardChoiceSerializer(many=True, read_only=True)

    class Meta(TastingSummarySerializer.Meta):
        fields = TastingSummarySerializer.Meta.fields + ("choices",)


@extend_schema_serializer(component_name="Timeline")
class TimelineSerializer(serializers.Serializer):
    aromas = AromaChoiceSerializer(many=True)
    total = serializers.IntegerField()
    results = TastingCardSerializer(many=True)
