from django.http import Http404
from django.shortcuts import get_object_or_404
from django.urls import reverse
from drf_spectacular.utils import OpenApiExample, OpenApiParameter, extend_schema
from rest_framework import generics
from rest_framework.response import Response

from config.conditions import conditional_response, require_current
from config.contracts import problem_responses
from config.controls import controls, present, route
from config.controls import tea as tea_controls
from config.views import V2APIView
from tea.common.pagination import CURSOR, page
from tea.common.permissions import filter_by_owner
from tea.common.serializers import INVALID, page_schema

from .models import Tea, TeaType
from .serializers import (
    TeaSerializer,
    TeaTypeSerializer,
    TeaUpdateSerializer,
    parse_tea,
)
from .services import create_tea, locked_tea, update_locked_tea

TEA_TYPES = TeaType.objects.order_by("name")
TEA_PAGE = page_schema("TeaPage", TeaSerializer)
TEA_FILTERS = [
    CURSOR,
    OpenApiParameter(
        "archived",
        bool,
        description="True lists only archived teas. Defaults to active teas.",
    ),
]
TEA_FIELDS = {"type", "name", "producer", "year"}


def _tea_page(request, *, version):
    archived = request.query_params.get("archived") == "true"
    owned = filter_by_owner(request.user, Tea.objects.select_related("type"))
    return page(
        request,
        owned.filter(archived_at__isnull=not archived),
        TeaSerializer,
        order="name",
        scope="archived" if archived else "active",
        version=version,
    )


# Retain the original OPTIONS names independently of Python class names.
class TeaTypeListView(generics.ListAPIView):
    name = "Types"
    queryset = TEA_TYPES
    serializer_class = TeaTypeSerializer
    http_method_names = ["get", "head", "options"]


class TeaListCreateView(generics.ListCreateAPIView):
    name = "Collection"
    serializer_class = TeaSerializer
    queryset = Tea.objects.select_related("type").order_by("name", "id")
    http_method_names = ["get", "post", "head", "options"]

    @extend_schema(parameters=TEA_FILTERS, responses={200: TEA_PAGE, 400: INVALID})
    def get(self, request, *args, **kwargs):
        return _tea_page(request, version="v1")

    def get_queryset(self):
        return filter_by_owner(self.request.user, self.queryset)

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


class TeaTypesResourceView(V2APIView):
    @extend_schema(
        operation_id="v2_tea_types",
        responses={200: TeaTypeSerializer(many=True), **problem_responses(403, 406)},
    )
    def get(self, request):
        data = TeaTypeSerializer(TEA_TYPES.all(), many=True).data
        return Response(
            present(request, data, lambda _: controls({"self": route("tea-types")}))
        )


class TeasResourceView(V2APIView):
    problem_fields = TEA_FIELDS

    @extend_schema(
        operation_id="v2_teas",
        parameters=TEA_FILTERS,
        description="Use the next Link with the same account and archive filter.",
        examples=[
            OpenApiExample(
                "Final active tea page",
                value={
                    "results": [
                        {
                            "id": 7,
                            "name": "Jasmine",
                            "type": 2,
                            "type_name": "Green",
                            "producer": "Farm",
                            "year": 2025,
                            "archived_at": None,
                        }
                    ],
                    "next": None,
                },
                response_only=True,
            )
        ],
        responses={200: TEA_PAGE, **problem_responses(400, 403, 406)},
    )
    def get(self, request):
        return _tea_page(request, version="v2")

    @extend_schema(
        operation_id="v2_create_tea",
        request=TeaSerializer,
        examples=[
            OpenApiExample(
                "Create a tea",
                value={"name": "Jasmine", "type": 2, "year": 2025},
                request_only=True,
            )
        ],
        responses={201: TeaSerializer, **problem_responses(400, 403, 406, 415)},
    )
    def post(self, request):
        tea = create_tea(request.user.pk, request.data, parse=parse_tea)
        location = reverse("v2-tea-detail", args=[tea.pk])
        response = conditional_response(
            request,
            present(request, TeaSerializer(tea).data, tea_controls),
            target=location,
            status=201,
        )
        response["Location"] = location
        return response


class TeaResourceView(V2APIView):
    problem_fields = TEA_FIELDS | {"archive"}

    def representation(self, request, tea):
        return conditional_response(
            request,
            present(request, TeaSerializer(tea).data, tea_controls),
            target=reverse("v2-tea-detail", args=[tea.pk]),
        )

    @extend_schema(
        operation_id="v2_tea_detail",
        responses={200: TeaSerializer, **problem_responses(403, 404, 406)},
    )
    def get(self, request, pk):
        rows = filter_by_owner(request.user, Tea.objects.select_related("type"))
        return self.representation(request, get_object_or_404(rows, pk=pk))

    @extend_schema(
        operation_id="v2_update_tea",
        request=TeaUpdateSerializer,
        description=(
            "Send the detail ETag as If-Match. Only supplied fields change. "
            "After a 412, read the current tea and review the edit again."
        ),
        examples=[
            OpenApiExample(
                "Archive and correct producer",
                value={"archive": True, "producer": "Farm"},
                request_only=True,
            )
        ],
        responses={
            200: TeaSerializer,
            **problem_responses(400, 403, 404, 406, 412, 415, 428),
        },
    )
    def patch(self, request, pk):
        try:
            with locked_tea(request.user.pk, pk) as tea:
                require_current(request, self.representation(request, tea))
                update_locked_tea(tea, parse_tea(request.data, partial=True))
                return self.representation(request, tea)
        except Tea.DoesNotExist as error:
            raise Http404 from error
