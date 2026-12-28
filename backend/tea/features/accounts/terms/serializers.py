from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin


class TermsAcceptanceSerializer(StrictFieldsMixin, serializers.Serializer):
    kind = serializers.ChoiceField(choices=["terms"])
    locale = serializers.ChoiceField(choices=["en", "ua", "cs"])
    version = serializers.CharField(max_length=64, trim_whitespace=False)
    digest = serializers.RegexField(r"^[0-9a-f]{64}$", trim_whitespace=False)
    accepted = serializers.BooleanField()

    def to_internal_value(self, data):
        if not isinstance(data, dict) or data.get("accepted") is not True:
            raise serializers.ValidationError(
                {"accepted": "Explicit acceptance required."}
            )
        for field in ("version", "digest"):
            if not isinstance(data.get(field), str):
                raise serializers.ValidationError({field: "Expected a string."})
        return super().to_internal_value(data)


class TermsDocumentSerializer(serializers.Serializer):
    kind = serializers.CharField()
    locale = serializers.CharField()
    language = serializers.CharField()
    version = serializers.CharField()
    digest = serializers.CharField()
    path = serializers.CharField()


class TermsReceiptSerializer(serializers.Serializer):
    kind = serializers.CharField()
    locale = serializers.CharField()
    version = serializers.CharField()
    digest = serializers.CharField()
    accepted_at = serializers.DateTimeField()


class TermsSerializer(serializers.Serializer):
    state = serializers.CharField()
    version = serializers.CharField()
    documents = TermsDocumentSerializer(many=True)
    receipt = TermsReceiptSerializer(allow_null=True)


class TermsDismissalSerializer(StrictFieldsMixin, serializers.Serializer):
    version = serializers.CharField(max_length=64, trim_whitespace=False)
