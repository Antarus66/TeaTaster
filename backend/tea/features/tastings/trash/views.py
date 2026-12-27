from django.shortcuts import get_object_or_404
from drf_spectacular.utils import OpenApiExample, extend_schema
from rest_framework.exceptions import APIException
from rest_framework.response import Response

from config.conditions import conditional_response, require_current
from config.contracts import problem_responses
from config.controls import present, route
from config.navigation import state as state_controls
from config.views import V2APIView
from tea.common.pagination import CURSOR, page
from tea.common.serializers import page_schema

from .queries import owner_tastings, trashed_tastings
from .serializers import (
    PurgeConfirmationSerializer,
    TastingStateSerializer,
    TrashEntrySerializer,
)
from .services import (
    StaleEntryError,
    locked_state_candidates,
    purge_tastings,
    set_tasting_state,
)

TRASH_PAGE = page_schema("TrashPage", TrashEntrySerializer)
ENTRY_VERSION = "0c84072e-3077-4b6c-a5c9-423561b92c63"


def _trash_page(request):
    rows = trashed_tastings(request.user).select_related("tea__type")
    return page(
        request,
        rows,
        TrashEntrySerializer,
        order="-deleted_at",
        scope="trash",
    )


class PurgeConflictAPIError(APIException):
    status_code = 409
    default_detail = "Trash entry changed. Review trash again."


def _purge(request):
    serializer = PurgeConfirmationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    try:
        purge_tastings(request.user, **serializer.validated_data)
    except StaleEntryError as error:
        raise PurgeConflictAPIError from error
    return Response(status=204)


def _state_response(request, row):
    state = "trashed" if row.deleted_at is not None else "active"
    data = TastingStateSerializer({"state": state}).data
    return conditional_response(
        request,
        present(request, data, state_controls, row.pk),
        target=route("state", row.pk),
        generation=row.lifecycle_version,
    )


class TastingStateView(V2APIView):
    problem_fields = ("state",)

    @extend_schema(
        operation_id="v2_state",
        responses={200: TastingStateSerializer, **problem_responses(403, 404, 406)},
    )
    def get(self, request, pk):
        row = get_object_or_404(owner_tastings(request.user), pk=pk)
        return _state_response(request, row)

    @extend_schema(
        operation_id="v2_set_state",
        request=TastingStateSerializer,
        description=(
            "Supply the state ETag as If-Match. Moving to trash revokes sharing. "
            "Restore keeps the tasting private. A repeated target preserves its tag."
        ),
        examples=[
            OpenApiExample("Move to trash", value={"state": "trashed"}),
            OpenApiExample("Restore", value={"state": "active"}),
        ],
        responses={
            200: TastingStateSerializer,
            **problem_responses(400, 403, 404, 406, 412, 415, 428),
        },
    )
    def patch(self, request, pk):
        with locked_state_candidates(request.user) as rows:
            row = get_object_or_404(rows, pk=pk)
            require_current(request, _state_response(request, row))
            serializer = TastingStateSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            set_tasting_state(
                row, trashed=serializer.validated_data["state"] == "trashed"
            )
            return _state_response(request, row)


class VersionedTrashListView(V2APIView):
    @extend_schema(
        operation_id="v2_trash",
        parameters=[CURSOR],
        description=(
            "Follow the next Link for the same owner. Keep each entry_version "
            "with its confirmed ID when requesting a purge."
        ),
        examples=[
            OpenApiExample(
                "Final trash page",
                response_only=True,
                value={
                    "results": [
                        {
                            "id": 42,
                            "entry_version": ENTRY_VERSION,
                            "started_at": "2026-03-01T10:00:00Z",
                            "tea": {
                                "id": 7,
                                "type": 2,
                                "type_name": "Green",
                                "name": "Mist",
                                "archived_at": None,
                            },
                            "tracking": False,
                            "rating": None,
                        }
                    ],
                    "next": None,
                },
            )
        ],
        responses={200: TRASH_PAGE, **problem_responses(400, 403, 406)},
    )
    def get(self, request):
        return _trash_page(request)


class VersionedTrashPurgeView(V2APIView):
    problem_fields = ("ids", "entry_versions")

    @extend_schema(
        operation_id="v2_purge",
        request=PurgeConfirmationSerializer,
        description=(
            "Permanently remove up to 100 confirmed entries. A replaced trash "
            "occurrence rejects the whole batch. Review the list again after a 409."
        ),
        examples=[
            OpenApiExample(
                "Confirm one entry",
                request_only=True,
                value={"ids": [42], "entry_versions": {"42": ENTRY_VERSION}},
            )
        ],
        responses={204: None, **problem_responses(400, 403, 406, 409, 415)},
    )
    def post(self, request):
        return _purge(request)
