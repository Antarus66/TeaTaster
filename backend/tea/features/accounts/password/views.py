from allauth.headless.account import views as allauth_views
from allauth.headless.constants import Client
from django.conf import settings
from django.db import IntegrityError, transaction
from drf_spectacular.utils import OpenApiParameter, extend_schema
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import controls, present
from config.social import safe_return
from config.views import V2APIView
from tea.features.accounts.services import issue_password_proof, session_provider

from . import adapters
from .serializers import (
    CredentialsSerializer,
    MailKeySerializer,
    PasswordLoginSerializer,
    PasswordOutcomeSerializer,
    PasswordProofSerializer,
    ResetPasswordSerializer,
    ResetRequestSerializer,
)


def _post_responses(*additional):
    return {
        200: PasswordOutcomeSerializer,
        **problem_responses(400, 403, 404, 406, 415, *additional),
    }


def _read_responses(*additional):
    return {
        200: PasswordOutcomeSerializer,
        **problem_responses(404, 406, 409, *additional),
    }


def outcome(request, state, **values):
    return Response(present(request, {"state": state, **values}, _no_controls))


def _no_controls(data):
    return controls()


def _fields(request, serializer_type):
    # Allauth reads the same Django request. Cache the original body
    # before the versioned parser reads the stream.
    _ = request._request.body
    serializer = serializer_type(data=request.data)
    serializer.is_valid(raise_exception=True)
    return serializer.validated_data


def _mail_available():
    if not settings.PASSWORD_AUTH_MAIL:
        raise adapters.MailUnavailable


def _require_guest(request):
    if request.user.is_authenticated:
        raise adapters.Conflict


def _require_valid(status, content):
    if status != 400:
        return
    errors = {
        row["param"]: "invalid"
        for row in content.get("errors", ())
        if row.get("param") in ("email", "password")
    }
    raise ValidationError(errors or "Check the submitted data.")


def _signed_in(request, raw, next_path):
    if raw.user.is_authenticated:
        return outcome(request, "signed-in", next=next_path)
    _mail_available()
    return outcome(request, "check-email")


class PasswordView(V2APIView):
    terms_exempt = True
    permission_classes = [AllowAny]
    problem_fields = ("email", "password", "key", "purpose")

    def check_permissions(self, request):
        if not settings.PASSWORD_AUTH:
            raise NotFound
        super().check_permissions(request)
        if request.method == "POST" and not request.user.is_authenticated:
            SessionAuthentication().enforce_csrf(request)

    @property
    def default_response_headers(self):
        return {**super().default_response_headers, "Referrer-Policy": "no-referrer"}


class SignupView(PasswordView):
    @extend_schema(
        operation_id="v2_password_signup",
        request=CredentialsSerializer,
        responses=_post_responses(409, 429, 503),
    )
    def post(self, request):
        _require_guest(request)
        _mail_available()
        _fields(request, CredentialsSerializer)
        raw = request._request
        try:
            with transaction.atomic():
                status, content = adapters.invoke(adapters.signup, raw)
        except IntegrityError:
            # Allauth can retry its account and username checks after a
            # competing signup commits.
            with transaction.atomic():
                status, content = adapters.invoke(adapters.signup, raw)
        _require_valid(status, content)
        return _signed_in(request, raw, "/")


class SignInView(PasswordView):
    @extend_schema(
        operation_id="v2_password_login",
        request=PasswordLoginSerializer,
        responses=_post_responses(409, 429, 503),
    )
    def post(self, request):
        _require_guest(request)
        fields = _fields(request, PasswordLoginSerializer)
        raw = request._request
        destination = safe_return(fields.get("next"))
        raw.tea_password_return = destination
        status, content = adapters.invoke(adapters.sign_in, raw)
        _require_valid(status, content)
        return _signed_in(request, raw, destination)


class IndependentVerifyEmailView(allauth_views.VerifyEmailView):
    def post(self, request, *args, **kwargs):
        # Allauth has already validated the link when it calls post().
        # Confirm independently of any staged sign-in on this browser.
        adapters.clear_pending_login(request)
        self.stage = None
        return super().post(request, *args, **kwargs)


verify_email = IndependentVerifyEmailView.as_api_view(client=Client.BROWSER)


class VerifyEmailView(PasswordView):
    @extend_schema(
        operation_id="v2_password_verify_link",
        parameters=[
            OpenApiParameter("X-Email-Verification-Key", str, "header", required=True)
        ],
        responses=_read_responses(),
    )
    def get(self, request):
        _require_guest(request)
        status, content = adapters.invoke(verify_email, request._request)
        if status != 200:
            raise NotFound
        return outcome(request, "valid-link", email=content["data"]["email"])

    @extend_schema(
        operation_id="v2_password_verify",
        request=MailKeySerializer,
        responses=_post_responses(409),
    )
    def post(self, request):
        _require_guest(request)
        _fields(request, MailKeySerializer)
        try:
            with transaction.atomic():
                status, _ = adapters.invoke(verify_email, request._request)
        except IntegrityError as error:
            raise NotFound from error
        if status not in (200, 401):
            raise NotFound
        return outcome(request, "confirmed")


class VerifiedResetRequestView(allauth_views.RequestPasswordResetView):
    input_class = adapters.VerifiedResetRequestInput


request_reset = VerifiedResetRequestView.as_api_view(client=Client.BROWSER)


class ResetRequestView(PasswordView):
    @extend_schema(
        operation_id="v2_password_reset_request",
        request=ResetRequestSerializer,
        responses=_post_responses(409, 429, 503),
    )
    def post(self, request):
        _require_guest(request)
        _mail_available()
        _fields(request, ResetRequestSerializer)
        status, content = adapters.invoke(request_reset, request._request)
        _require_valid(status, content)
        return outcome(request, "reset-requested")


class ResetPasswordView(PasswordView):
    @extend_schema(
        operation_id="v2_password_reset_link",
        parameters=[
            OpenApiParameter("X-Password-Reset-Key", str, "header", required=True)
        ],
        responses=_read_responses(429),
    )
    def get(self, request):
        _require_guest(request)
        status, _ = adapters.invoke(adapters.inspect_reset_password, request._request)
        if status != 200:
            raise NotFound
        return outcome(request, "valid-link")

    @extend_schema(
        operation_id="v2_password_reset",
        request=ResetPasswordSerializer,
        responses=_post_responses(409, 429),
    )
    def post(self, request):
        _require_guest(request)
        _fields(request, ResetPasswordSerializer)
        status, content = adapters.invoke(adapters.reset_password, request._request)
        if any(row.get("param") == "key" for row in content.get("errors", ())):
            raise NotFound
        _require_valid(status, content)
        return outcome(request, "password-reset")


class PasswordProofView(PasswordView):
    permission_classes = [IsAuthenticated]

    @extend_schema(
        operation_id="v2_password_proof",
        request=PasswordProofSerializer,
        responses=_post_responses(429),
    )
    def post(self, request):
        raw = request._request
        if session_provider(raw) != "password":
            raise PermissionDenied
        fields = _fields(request, PasswordProofSerializer)
        status, content = adapters.invoke(adapters.reauthenticate, raw)
        _require_valid(status, content)
        if status != 200 or not issue_password_proof(raw, fields["purpose"]):
            raise PermissionDenied
        return outcome(request, "proof-approved")
