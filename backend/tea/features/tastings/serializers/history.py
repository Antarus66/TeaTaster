from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.features.wheels.serializers import (
    AromaChoiceSerializer,
    WheelEditionSerializer,
)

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


@extend_schema_serializer(component_name="CardChoice")
class CardChoiceSerializer(AromaChoiceSerializer):
    def get_fields(self):
        return {**super().get_fields(), "color": serializers.CharField()}


@extend_schema_serializer(component_name="ProfileBand")
class ProfileBandSerializer(CardChoiceSerializer):
    start = serializers.IntegerField(min_value=0)
    end = serializers.IntegerField(min_value=1)
    depth = serializers.IntegerField(min_value=0)
    ring = serializers.ChoiceField(choices=("taste", "character"), required=False)
    family_key = serializers.CharField(required=False)


class ProfileDrawingSerializer(serializers.Serializer):
    color = serializers.CharField()
    slots = CardChoiceSerializer(many=True)
    bands = ProfileBandSerializer(many=True)


class ProfileFaceSerializer(serializers.Serializer):
    publication_id = serializers.IntegerField(min_value=1)
    revision = serializers.IntegerField(min_value=1)
    edition = WheelEditionSerializer(required=False)
    drawing = ProfileDrawingSerializer(allow_null=True)


class ProfileGroupSerializer(serializers.Serializer):
    number = serializers.IntegerField(min_value=1, max_value=20, required=False)
    picks = serializers.ListField(child=serializers.UUIDField())
    intensities = serializers.DictField(
        required=False,
        child=serializers.IntegerField(min_value=1, max_value=5),
    )


class CardProfileSerializer(serializers.Serializer):
    publication_id = serializers.IntegerField(min_value=1)
    groups = ProfileGroupSerializer(many=True)


@extend_schema_serializer(component_name="Card")
class TastingCardSerializer(TastingSummarySerializer):
    profile = CardProfileSerializer(read_only=True)
    choices = CardChoiceSerializer(many=True, read_only=True)

    class Meta(TastingSummarySerializer.Meta):
        fields = TastingSummarySerializer.Meta.fields + ("choices", "profile")


@extend_schema_serializer(component_name="Timeline")
class TimelineSerializer(serializers.Serializer):
    profile_faces = ProfileFaceSerializer(many=True)
    aromas = AromaChoiceSerializer(many=True)
    total = serializers.IntegerField()
    results = TastingCardSerializer(many=True)
