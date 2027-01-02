from io import BytesIO

from rest_framework import serializers
from rest_framework.renderers import JSONRenderer

from tea.common.serializers import StrictFieldsMixin
from tea.features.accounts.terms.serializers import TermsReceiptSerializer

MAX_BYTES = 16 * 1024 * 1024


class DeletionSerializer(StrictFieldsMixin, serializers.Serializer):
    confirm = serializers.BooleanField()
    confirmation = serializers.RegexField(r"^[0-9a-f]{64}$", trim_whitespace=False)

    def to_internal_value(self, data):
        if not isinstance(data, dict) or data.get("confirm") is not True:
            raise serializers.ValidationError({"confirm": "Confirmation required."})
        return super().to_internal_value(data)


class AccountDetailsSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField(allow_null=True)
    email = serializers.EmailField(allow_null=True)
    method = serializers.CharField(allow_null=True)
    receipt = TermsReceiptSerializer(allow_null=True)
    protected = serializers.BooleanField()


class ExportTeaSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    name = serializers.CharField()
    type_id = serializers.IntegerField()
    type_name = serializers.CharField(source="type.name")
    producer = serializers.CharField()
    year = serializers.IntegerField(allow_null=True)
    archived_at = serializers.DateTimeField(allow_null=True)


class ExportTastingSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    draft_id = serializers.UUIDField()
    tea_id = serializers.IntegerField()
    wheel_id = serializers.IntegerField()
    started_at = serializers.DateTimeField()
    saved_at = serializers.DateTimeField()
    deleted_at = serializers.DateTimeField(allow_null=True)
    tracking = serializers.BooleanField()
    rating = serializers.IntegerField(allow_null=True)
    notes = serializers.CharField()


class ExportObservationSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    tasting_id = serializers.IntegerField()
    key = serializers.IntegerField()
    temperature = serializers.FloatField(allow_null=True)
    volume = serializers.FloatField(allow_null=True)
    weight = serializers.FloatField(allow_null=True)
    seconds = serializers.FloatField(allow_null=True)


class ExportPickSerializer(serializers.Serializer):
    group_id = serializers.IntegerField()
    node_id = serializers.UUIDField()
    intensity = serializers.IntegerField(allow_null=True)


class ExportGrantSerializer(serializers.Serializer):
    tasting_id = serializers.IntegerField()
    include_notes = serializers.BooleanField()


class ExportMembershipSerializer(serializers.Serializer):
    plan = serializers.CharField(source="plan.key")
    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(allow_null=True)
    revoked_at = serializers.DateTimeField(allow_null=True)
    created_at = serializers.DateTimeField()


class ExportPurgedSerializer(serializers.Serializer):
    draft_id = serializers.UUIDField()
    tasting_id = serializers.IntegerField()


class AccountExportSerializer(serializers.Serializer):
    schema_version = serializers.IntegerField()
    created_at = serializers.DateTimeField()
    account = AccountDetailsSerializer()
    terms = TermsReceiptSerializer(many=True)
    teas = ExportTeaSerializer(many=True)
    tastings = ExportTastingSerializer(many=True)
    observations = ExportObservationSerializer(many=True)
    picks = ExportPickSerializer(many=True)
    memberships = ExportMembershipSerializer(many=True)
    grants = ExportGrantSerializer(many=True)
    purged = ExportPurgedSerializer(many=True)


class ExportBuffer(BytesIO):
    """Keep the entire file private until every field is encoded."""

    def write(self, data):
        if self.tell() + len(data) > MAX_BYTES:
            raise OverflowError
        return super().write(data)

    def encode(self, snapshot, negotiated):
        encode = JSONRenderer().render
        if negotiated:
            self.write(b'{"_links":{},"_actions":{},"data":')
        self.write(b"{")
        for index, (key, field) in enumerate(AccountExportSerializer().fields.items()):
            if index:
                self.write(b",")
            self.write(encode(key) + b":")
            value = snapshot[key]
            if isinstance(field, serializers.ListSerializer):
                self.write(b"[")
                for i, row in enumerate(value.iterator(chunk_size=32)):
                    if i:
                        self.write(b",")
                    self.write(encode(field.child.to_representation(row)))
                self.write(b"]")
            else:
                self.write(encode(field.to_representation(value)))
        self.write(b"}}" if negotiated else b"}")
        self.seek(0)
