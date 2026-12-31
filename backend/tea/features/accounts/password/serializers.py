from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin


class CredentialsSerializer(StrictFieldsMixin, serializers.Serializer):
    email = serializers.EmailField(max_length=254)
    password = serializers.CharField(trim_whitespace=False, max_length=1024)


class PasswordLoginSerializer(CredentialsSerializer):
    next = serializers.CharField(required=False, max_length=100)


class ResetRequestSerializer(StrictFieldsMixin, serializers.Serializer):
    email = serializers.EmailField(max_length=254)


class MailKeySerializer(StrictFieldsMixin, serializers.Serializer):
    key = serializers.CharField(trim_whitespace=False, max_length=256)


class ResetPasswordSerializer(MailKeySerializer):
    password = serializers.CharField(trim_whitespace=False, max_length=1024)


class PasswordProofSerializer(StrictFieldsMixin, serializers.Serializer):
    password = serializers.CharField(trim_whitespace=False, max_length=1024)
    purpose = serializers.ChoiceField(choices=("export", "delete"))


class PasswordOutcomeSerializer(serializers.Serializer):
    state = serializers.ChoiceField(
        choices=(
            "signed-in",
            "check-email",
            "confirmed",
            "reset-requested",
            "password-reset",
            "valid-link",
            "proof-approved",
        )
    )
    email = serializers.EmailField(required=False)
    next = serializers.CharField(required=False)
