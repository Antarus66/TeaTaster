from drf_spectacular.utils import extend_schema, OpenApiParameter
from django.utils import timezone
from rest_framework import generics, serializers

from .identity import owned
from .pages import CURSOR, INVALID, page, page_schema
from .models import Tea, TeaType


class Strict:
    def to_internal_value(self, data):
        allowed = {name for name, field in self.fields.items() if not field.read_only}
        if not isinstance(data, dict) or set(data) - allowed:
            raise serializers.ValidationError({"detail": "Unexpected fields"})
        return super().to_internal_value(data)


class TypeData(serializers.ModelSerializer):
    class Meta:
        model = TeaType
        fields = ("id", "name")


class TeaFields(Strict, serializers.ModelSerializer):
    year = serializers.IntegerField(
        min_value=1, max_value=9999, required=False, allow_null=True
    )
    type_name = serializers.CharField(source="type.name", read_only=True)

    class Meta:
        model = Tea
        fields = ("id", "type", "type_name", "name", "producer", "year", "archived_at")
        read_only_fields = ("id", "archived_at")


class TeaUpdate(TeaFields):
    archive = serializers.BooleanField(write_only=True, required=False)

    class Meta(TeaFields.Meta):
        fields = TeaFields.Meta.fields + ("archive",)

    def update(self, instance, validated_data):
        if "archive" in validated_data:
            validated_data["archived_at"] = timezone.now() if validated_data.pop("archive") else None
        return super().update(instance, validated_data)


class Types(generics.ListAPIView):
    queryset = TeaType.objects.order_by("name")
    serializer_class = TypeData


class Collection(generics.ListCreateAPIView):
    serializer_class = TeaFields
    queryset = Tea.objects.select_related("type").order_by("name", "id")

    @extend_schema(
        parameters=[CURSOR, OpenApiParameter("archived", bool, description="True lists only archived teas. Defaults to active teas.")],
        responses={200: page_schema("TeaPage", TeaFields), 400: INVALID},
    )
    def get(self, request, *args, **kwargs):
        scope = "archived" if request.query_params.get("archived") == "true" else "active"
        return page(request, self.get_queryset(), TeaFields, order="name", scope=scope)

    def get_queryset(self):
        archived = self.request.query_params.get("archived") == "true"
        return owned(self.request, self.queryset).filter(archived_at__isnull=not archived)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class TeaDetail(generics.RetrieveUpdateAPIView):
    serializer_class = TeaUpdate
    queryset = Tea.objects.all()
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return owned(self.request, self.queryset)
