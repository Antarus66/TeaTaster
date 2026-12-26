from django.shortcuts import get_object_or_404
from django.urls import reverse
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework.exceptions import APIException, ValidationError
from rest_framework.parsers import JSONParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .exceptions import DraftConflictError, TastingInputError
from .queries import get_timeline, tasting_details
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
from .services import correct_metadata, locked_tastings, save_tasting


class DraftConflictAPIError(APIException):
    status_code = 409


class TastingListCreateView(APIView):
    parser_classes = [JSONParser]
    name = "Tastings"

    @extend_schema(
        operation_id="timeline",
        parameters=[TimelineFiltersSerializer],
        responses=TimelineSerializer,
    )
    def get(self, request):
        filters = TimelineFiltersSerializer(data=request.query_params)
        filters.is_valid(raise_exception=True)
        try:
            timeline = get_timeline(request.user, filters.validated_data)
        except TastingInputError as error:
            raise ValidationError(str(error)) from error
        return Response(TimelineSerializer(timeline).data)

    @extend_schema(
        request=TastingSubmissionSerializer,
        responses={200: TastingReceiptSerializer, 201: TastingReceiptSerializer},
    )
    def post(self, request):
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
        receipt = TastingReceiptSerializer(result)
        if result.created:
            location = reverse("tasting-detail", args=[result.id])
            return Response(receipt.data, status=201, headers={"Location": location})
        return Response(receipt.data)


class TastingDetailView(APIView):
    name = "Detail"

    @extend_schema(responses=TastingResultSerializer)
    def get(self, request, pk):
        row = get_object_or_404(tasting_details(request.user), pk=pk)
        return Response(TastingResultSerializer(row).data)

    @extend_schema(
        request=TastingMetadataSerializer,
        responses=TastingResultSerializer,
        examples=[
            OpenApiExample(
                "Correction",
                value={"rating": 5, "groups": [{"number": 3, "temperature": 92}]},
                request_only=True,
            )
        ],
    )
    def patch(self, request, pk):
        with locked_tastings(request.user) as rows:
            row = get_object_or_404(rows, pk=pk)
            serializer = TastingMetadataSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            try:
                correct_metadata(row, serializer.validated_data)
            except TastingInputError as error:
                raise ValidationError(str(error)) from error
            updated = tasting_details(request.user).get(pk=row.pk)
            return Response(TastingResultSerializer(updated).data)
