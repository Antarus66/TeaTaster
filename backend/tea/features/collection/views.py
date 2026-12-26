from django.urls import reverse
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework import generics

from tea.common.pagination import CURSOR, page
from tea.common.permissions import filter_by_owner
from tea.common.serializers import INVALID, page_schema

from .models import Tea, TeaType
from .serializers import TeaSerializer, TeaTypeSerializer, TeaUpdateSerializer


# Retain the original OPTIONS names independently of Python class names.
class TeaTypeListView(generics.ListAPIView):
    name = "Types"
    queryset = TeaType.objects.order_by("name")
    serializer_class = TeaTypeSerializer
    http_method_names = ["get", "head", "options"]


class TeaListCreateView(generics.ListCreateAPIView):
    name = "Collection"
    serializer_class = TeaSerializer
    queryset = Tea.objects.select_related("type").order_by("name", "id")
    http_method_names = ["get", "post", "head", "options"]

    @property
    def archived(self):
        return self.request.query_params.get("archived") == "true"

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
        scope = "archived" if self.archived else "active"
        return page(
            request, self.get_queryset(), TeaSerializer, order="name", scope=scope
        )

    def get_queryset(self):
        return filter_by_owner(self.request.user, self.queryset).filter(
            archived_at__isnull=not self.archived
        )

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def get_success_headers(self, data):
        return {"Location": reverse("tea-detail", kwargs={"pk": data["id"]})}


class TeaDetailView(generics.RetrieveUpdateAPIView):
    name = "Tea Detail"
    serializer_class = TeaUpdateSerializer
    queryset = Tea.objects.all()
    http_method_names = ["get", "patch", "head", "options"]

    def get_queryset(self):
        return filter_by_owner(self.request.user, self.queryset)
