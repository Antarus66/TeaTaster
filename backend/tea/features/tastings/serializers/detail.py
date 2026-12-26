from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.features.collection.serializers import TeaSerializer
from tea.features.tastings.models import Tasting
from tea.features.wheels.serializers import WheelSerializer

from .observations import ObservationFieldsSerializer


@extend_schema_serializer(component_name="Receipt")
class TastingReceiptSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tasting
        fields = ("id", "draft_id")


@extend_schema_serializer(component_name="GroupData")
class ObservationGroupSerializer(ObservationFieldsSerializer):
    def to_representation(self, instance):
        result = {
            field: getattr(instance, field)
            for field in ("temperature", "volume", "weight", "seconds")
        }
        if instance.key:
            result["number"] = instance.key
        picks = instance.picks.all()
        result["picks"] = [str(pick.node_id) for pick in picks]
        strengths = {
            str(pick.node_id): pick.intensity
            for pick in picks
            if pick.intensity is not None
        }
        if strengths:
            result["intensities"] = strengths
        return result


@extend_schema_serializer(component_name="Summary")
class TastingSummarySerializer(serializers.ModelSerializer):
    tea = TeaSerializer()

    class Meta:
        model = Tasting
        fields = ("id", "tea", "started_at", "rating", "tracking")


@extend_schema_serializer(component_name="Result")
class TastingResultSerializer(TastingSummarySerializer):
    groups = ObservationGroupSerializer(many=True)
    wheel = WheelSerializer(source="display_wheel")

    class Meta(TastingSummarySerializer.Meta):
        fields = TastingSummarySerializer.Meta.fields + (
            "notes",
            "saved_at",
            "groups",
            "wheel",
        )
