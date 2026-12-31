from django.conf import settings
from django.core.exceptions import PermissionDenied
from django.db import DatabaseError
from django.http import FileResponse
from django.urls import reverse
from django.utils.crypto import constant_time_compare
from drf_spectacular.utils import extend_schema
from rest_framework.exceptions import APIException
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import controls, form, negotiated, present, route
from config.views import V2APIView
from tea.features.accounts.models import Identity
from tea.features.accounts.services import (
    consume_recent_proof,
    deletion_confirmation,
    has_recent_proof,
    session_provider,
)
from tea.features.retention.services import RecoveryGapError

from .queries import details
from .serializers import (
    AccountDetailsSerializer,
    AccountExportSerializer,
    DeletionSerializer,
    ExportBuffer,
)
from .services import erase_account, export_snapshot


class AccountUnavailable(APIException):
    status_code = 503


def _controls(data, request):
    path = route("account")
    provider = data["method"]
    links = {"self": path}
    actions = {}
    if provider == "password" or provider in settings.PROVIDERS:
        target = (
            route("password-proof")
            if provider == "password"
            else reverse("provider-login", args=[provider])
        )
        action = "verify-password" if provider == "password" else "verify"
        if has_recent_proof(request, "export"):
            links["export-account"] = route("export-account")
        else:
            actions["verify-export"] = form(
                action, target, next="/account", purpose="export"
            )
        if not data["protected"]:
            if confirmation := deletion_confirmation(request):
                actions["delete-account"] = form(
                    "delete-account", path, confirmation=confirmation
                )
            else:
                actions["verify-delete"] = form(
                    action, target, next="/account", purpose="delete"
                )
    return controls(links, actions)


class AccountDataView(V2APIView):
    permission_classes = [IsAuthenticated]
    terms_exempt = True

    @extend_schema(
        operation_id="v2_account",
        responses={200: AccountDetailsSerializer, **problem_responses(403, 406, 503)},
    )
    def get(self, request):
        if request.query_params:
            raise PermissionDenied
        try:
            account = details(request.user, session_provider(request))
            data = AccountDetailsSerializer(account).data
            return Response(present(request, data, _controls, request))
        except (DatabaseError, Identity.DoesNotExist) as error:
            raise AccountUnavailable from error

    @extend_schema(
        operation_id="v2_delete_account",
        request=DeletionSerializer,
        responses={204: None, **problem_responses(400, 403, 406, 415, 503)},
    )
    def delete(self, request):
        if request.query_params:
            raise PermissionDenied
        serializer = DeletionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        confirmation = serializer.validated_data["confirmation"]

        def authorize():
            expected = deletion_confirmation(request)
            return (
                expected
                and constant_time_compare(expected, confirmation)
                and consume_recent_proof(request, "delete")
            )

        try:
            erase_account(request.user.pk, authorize=authorize)
        except (DatabaseError, RecoveryGapError, Identity.DoesNotExist) as error:
            raise AccountUnavailable from error
        request.session.flush()
        return Response(status=204)


class ExportView(V2APIView):
    permission_classes = [IsAuthenticated]
    terms_exempt = True

    @extend_schema(
        operation_id="v2_export_account",
        responses={200: AccountExportSerializer, **problem_responses(403, 406, 503)},
    )
    def get(self, request):
        if request.query_params:
            raise PermissionDenied

        def authorize():
            Identity.objects.get(user=request.user)
            if has_recent_proof(request, "export"):
                return session_provider(request)
            return None

        buffer = ExportBuffer()
        try:
            export_snapshot(
                request.user,
                authorize=authorize,
                render=lambda rows: buffer.encode(rows, negotiated(request)),
            )
            return FileResponse(
                buffer,
                content_type=request.accepted_renderer.media_type,
                filename="tea-taster.json" if not negotiated(request) else "",
                as_attachment=not negotiated(request),
            )
        except PermissionDenied:
            buffer.close()
            raise
        except Exception as error:
            buffer.close()
            raise AccountUnavailable from error
