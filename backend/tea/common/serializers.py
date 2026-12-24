from drf_spectacular.utils import extend_schema_serializer, inline_serializer
from rest_framework import serializers

from .pagination import PAGE_SIZE


class StrictFieldsMixin:
    def to_internal_value(self, data):
        allowed = {name for name, field in self.fields.items() if not field.read_only}
        if not isinstance(data, dict) or set(data) - allowed:
            raise serializers.ValidationError({"detail": "Unexpected fields"})
        return super().to_internal_value(data)


INVALID = inline_serializer("InvalidCursor", fields={"detail": serializers.CharField()})


def page_schema(name, item):
    @extend_schema_serializer(many=False)
    class Page(serializers.Serializer):
        results = serializers.ListField(child=item(), max_length=PAGE_SIZE)
        next = serializers.CharField(allow_null=True)

    Page.__name__ = name
    return Page
