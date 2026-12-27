from django.shortcuts import get_object_or_404
from django.urls import reverse
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.parsers import JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from config.conditions import conditional_response, require_current
from config.contracts import problem_responses
from config.controls import negotiated, present
from config.navigation import detail, review
from config.views import V2APIView
from tea.common.pagination import page_response

from .exceptions import DraftConflictError, TastingInputError
from .queries import PAGE_SIZE, active_tastings, get_timeline, tasting_details
from .serializers import (
    TastingMetadataSerializer,
    TastingReceiptSerializer,
    TastingResultSerializer,
    TastingSubmissionSerializer,
    TimelineFiltersSerializer,
    TimelineSerializer,
    parse_draft_id,
    parse_submission,
)
from .services import (
    correct_metadata,
    locked_tasting_details,
    locked_tastings,
    save_tasting,
)

CORRECTION = OpenApiExample(
    "Correction",
    value={"rating": 5, "groups": [{"number": 3, "temperature": 92}]},
    request_only=True,
)


class DraftConflictAPIError(APIException):
    status_code = 409
    problem_type = "draft-conflict"


def _read_timeline(request):
    serializer = TimelineFiltersSerializer(data=request.query_params)
    serializer.is_valid(raise_exception=True)
    filters = serializer.validated_data
    try:
        timeline = get_timeline(request.user, filters)
    except TastingInputError as error:
        raise ValidationError(str(error)) from error
    return TimelineSerializer(timeline).data, filters


def _submit_tasting(request, detail_name):
    try:
        result = save_tasting(
            request.user.pk,
            request.data,
            parse_draft_id=parse_draft_id,
            parse_submission=parse_submission,
        )
    except DraftConflictError as error:
        raise DraftConflictAPIError(str(error)) from error
    except TastingInputError as error:
        raise ValidationError(str(error)) from error
    receipt = TastingReceiptSerializer(result).data
    if negotiated(request):
        available = (
            result.created
            or active_tastings(request.user).filter(pk=result.id).exists()
        )
        receipt = present(request, receipt, review, available)
    if result.created:
        location = reverse(detail_name, args=[result.id])
        return Response(receipt, status=201, headers={"Location": location})
    return Response(receipt)


class TastingListCreateView(APIView):
    parser_classes = [JSONParser]
    name = "Tastings"

    @extend_schema(
        operation_id="timeline",
        parameters=[TimelineFiltersSerializer],
        responses=TimelineSerializer,
    )
    def get(self, request):
        data, _ = _read_timeline(request)
        return Response(data)

    @extend_schema(
        request=TastingSubmissionSerializer,
        responses={200: TastingReceiptSerializer, 201: TastingReceiptSerializer},
    )
    def post(self, request):
        return _submit_tasting(request, "tasting-detail")


class VersionedTastingListView(V2APIView):
    problem_fields = frozenset(TimelineFiltersSerializer().fields) | frozenset(
        TastingSubmissionSerializer().fields
    )

    @extend_schema(
        operation_id="v2_timeline",
        parameters=[TimelineFiltersSerializer],
        responses={200: TimelineSerializer, **problem_responses(400, 403, 406)},
    )
    def get(self, request):
        data, filters = _read_timeline(request)
        return page_response(
            request, data, page_number=filters.get("page", 1), page_size=PAGE_SIZE
        )

    @extend_schema(
        operation_id="v2_save_tasting",
        request=TastingSubmissionSerializer,
        responses={
            200: TastingReceiptSerializer,
            201: TastingReceiptSerializer,
            **problem_responses(400, 403, 406, 409, 415),
        },
    )
    def post(self, request):
        return _submit_tasting(request, "v2-tasting-detail")


def _detail_response(request, row, *, conditional):
    data = TastingResultSerializer(row).data
    if conditional:
        return conditional_response(
            request,
            present(request, data, detail, request, row.lifecycle_version),
            target=reverse("v2-tasting-detail", args=[row.pk]),
            generation=row.lifecycle_version,
        )
    return Response(data)


def _correct_tasting(request, pk, *, conditional):
    with locked_tastings(request.user) as rows:
        get_object_or_404(rows.only("pk"), pk=pk)
        row = get_object_or_404(locked_tasting_details(request.user), pk=pk)
        if conditional:
            require_current(request, _detail_response(request, row, conditional=True))
        serializer = TastingMetadataSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            correct_metadata(row, serializer.validated_data)
        except TastingInputError as error:
            raise ValidationError(str(error)) from error
        # Group writes use queryset updates outside the prefetched rows.
        if "groups" in serializer.validated_data:
            row = tasting_details(request.user).get(pk=pk)
        return _detail_response(request, row, conditional=conditional)


class TastingDetailView(APIView):
    name = "Detail"

    @extend_schema(responses=TastingResultSerializer)
    def get(self, request, pk):
        row = get_object_or_404(tasting_details(request.user), pk=pk)
        return _detail_response(request, row, conditional=False)

    @extend_schema(
        request=TastingMetadataSerializer,
        responses=TastingResultSerializer,
        examples=[CORRECTION],
    )
    def patch(self, request, pk):
        return _correct_tasting(request, pk, conditional=False)


class VersionedTastingDetailView(V2APIView):
    problem_fields = frozenset(TastingMetadataSerializer().fields)

    @extend_schema(
        operation_id="v2_tasting_detail",
        responses={200: TastingResultSerializer, **problem_responses(403, 404, 406)},
    )
    def get(self, request, pk):
        row = get_object_or_404(tasting_details(request.user), pk=pk)
        return _detail_response(request, row, conditional=True)

    @extend_schema(
        operation_id="v2_correct_tasting",
        request=TastingMetadataSerializer,
        responses={
            200: TastingResultSerializer,
            **problem_responses(400, 403, 404, 406, 412, 415, 428),
        },
        examples=[CORRECTION],
    )
    def patch(self, request, pk):
        return _correct_tasting(request, pk, conditional=True)
