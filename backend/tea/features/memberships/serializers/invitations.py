from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin


class InvitationIssueInput(StrictFieldsMixin, serializers.Serializer):
    email = serializers.EmailField()
    plan = serializers.SlugField()
    duration_months = serializers.IntegerField(
        min_value=1, max_value=1200, allow_null=True
    )
    operation_id = serializers.UUIDField()
    locale = serializers.ChoiceField(choices=["en", "ua", "cs"])
    note = serializers.CharField(max_length=1000, allow_blank=True, required=False)


class InvitationResendInput(StrictFieldsMixin, serializers.Serializer):
    locale = serializers.ChoiceField(choices=["en", "ua", "cs"])
    note = serializers.CharField(max_length=1000, allow_blank=True, required=False)


class InvitationTokenInput(StrictFieldsMixin, serializers.Serializer):
    token = serializers.CharField(min_length=30, max_length=128, trim_whitespace=False)


class InvitationProofInput(StrictFieldsMixin, serializers.Serializer):
    locale = serializers.ChoiceField(choices=["en", "ua", "cs"])


class InvitationAcceptInput(StrictFieldsMixin, serializers.Serializer):
    identity = serializers.UUIDField()
    code = serializers.RegexField(r"^\d{6}$", required=False)
    confirm = serializers.BooleanField()

    def validate_confirm(self, value):
        if type(self.initial_data.get("confirm")) is not bool or not value:
            raise serializers.ValidationError("Confirm the receiving account.")
        return value


class InvitationReceiptSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    state = serializers.ChoiceField(["pending"])
    expires_at = serializers.DateTimeField()


class InvitationPreviewSerializer(serializers.Serializer):
    plan = serializers.CharField()
    duration_months = serializers.IntegerField(allow_null=True)
    expires_at = serializers.DateTimeField()


class InvitationAcceptedSerializer(serializers.Serializer):
    plan = serializers.CharField()
    ends_at = serializers.DateTimeField(allow_null=True)
    created = serializers.BooleanField()


class InvitationProofResponseSerializer(serializers.Serializer):
    state = serializers.ChoiceField(["sent"])


class InvitationListRowSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    email = serializers.EmailField()
    plan = serializers.CharField()
    duration_months = serializers.IntegerField(allow_null=True)
    created_at = serializers.DateTimeField()
    expires_at = serializers.DateTimeField()
    status = serializers.ChoiceField(["pending", "accepted", "expired", "revoked"])


class InvitationListSerializer(serializers.Serializer):
    results = InvitationListRowSerializer(many=True, max_length=50)
    next = serializers.IntegerField(allow_null=True)


class InvitationRevokeInput(StrictFieldsMixin, serializers.Serializer):
    revoke = serializers.BooleanField()

    def validate_revoke(self, value):
        if type(self.initial_data.get("revoke")) is not bool or not value:
            raise serializers.ValidationError("Confirm revocation.")
        return value
