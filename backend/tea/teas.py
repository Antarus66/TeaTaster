from django.utils import timezone
from drf_spectacular.utils import (
    OpenApiParameter,
    extend_schema,
    extend_schema_serializer,
)
from rest_framework import generics, serializers

from .common.pagination import CURSOR, page
from .common.permissions import filter_by_owner
from .common.serializers import INVALID, page_schema
from .features.collection.serializers import TeaSerializer
from .models import Tea, TeaType


class TypeData(serializers.ModelSerializer):
    class Meta:
        model = TeaType
        fields = ("id", "name")


@extend_schema_serializer(component_name="TeaUpdate")
class TeaUpdate(TeaSerializer):
    archive = serializers.BooleanField(write_only=True, required=False)

    class Meta(TeaSerializer.Meta):
        fields = TeaSerializer.Meta.fields + ("archive",)

    def update(self, instance, validated_data):
        if "archive" in validated_data:
            validated_data["archived_at"] = (
                timezone.now() if validated_data.pop("archive") else None
            )
        return super().update(instance, validated_data)


class Types(generics.ListAPIView):
    queryset = TeaType.objects.order_by("name")
    serializer_class = TypeData


class Collection(generics.ListCreateAPIView):
    serializer_class = TeaSerializer
    queryset = Tea.objects.select_related("type").order_by("name", "id")

    @extend_schema(
        parameters=[
            CURSOR,
            OpenApiParameter(
                "archived",
                bool,
                description="True lists only archived teas. Defaults to active teas.",
            ),
        ],
        responses={200: page_schema("TeaPage", TeaSerializer), 400: INVALID},
    )
    def get(self, request, *args, **kwargs):
        scope = (
            "archived" if request.query_params.get("archived") == "true" else "active"
        )
        return page(
            request, self.get_queryset(), TeaSerializer, order="name", scope=scope
        )

    def get_queryset(self):
        archived = self.request.query_params.get("archived") == "true"
        return filter_by_owner(self.request.user, self.queryset).filter(
            archived_at__isnull=not archived
        )

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class TeaDetail(generics.RetrieveUpdateAPIView):
    serializer_class = TeaUpdate
    queryset = Tea.objects.all()
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return filter_by_owner(self.request.user, self.queryset)
