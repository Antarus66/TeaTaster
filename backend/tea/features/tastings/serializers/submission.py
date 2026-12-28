from drf_spectacular.utils import extend_schema_serializer
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin
from tea.features.collection.serializers import TeaSerializer

from ..exceptions import TastingInputError
from ..fields import StrictIntegerField
from ..validators import validate_submission
from .metadata import TastingMetadataSerializer
from .observations import ObservationFieldsSerializer


@extend_schema_serializer(component_name="Observation")
class ObservationSerializer(StrictFieldsMixin, ObservationFieldsSerializer):
    def validate_intensities(self, value):
        result = {}
        key_field = serializers.UUIDField()
        for key, strength in value.items():
            node = key_field.run_validation(key)
            if node in result:
                raise serializers.ValidationError("Repeated intensity")
            result[node] = strength
        return result

    def validate_picks(self, value):
        if len(set(value)) != len(value):
            raise serializers.ValidationError("Repeated pick")
        return value


@extend_schema_serializer(component_name="Submission")
class TastingSubmissionSerializer(TastingMetadataSerializer):
    draft_id = serializers.UUIDField()
    started_at = serializers.DateTimeField()
    wheel = StrictIntegerField(min_value=1)
    tea = StrictIntegerField(min_value=1, required=False)
    inline = TeaSerializer(required=False)
    tracking = serializers.BooleanField()
    groups = ObservationSerializer(many=True, allow_empty=False)

    def validate(self, data):
        try:
            validate_submission(
                data, self.initial_data["tracking"], user=self.context.get("user")
            )
        except TastingInputError as error:
            raise serializers.ValidationError(str(error)) from error
        return data


def parse_draft_id(payload):
    value = payload.get("draft_id") if isinstance(payload, dict) else None
    return serializers.UUIDField().run_validation(value)


def parse_submission(payload, *, user=None):
    serializer = TastingSubmissionSerializer(data=payload, context={"user": user})
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data
