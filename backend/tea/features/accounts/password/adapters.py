"""Boundary to the pinned allauth browser operations."""

import json
from smtplib import SMTPException

from allauth.account.adapter import DefaultAccountAdapter
from allauth.account.internal.stagekit import clear_login
from allauth.account.models import EmailAddress
from allauth.decorators import rate_limit
from allauth.headless.account import views
from allauth.headless.account.inputs import RequestPasswordResetInput
from allauth.headless.base.response import AuthenticationResponse
from allauth.headless.constants import Client
from django.conf import settings
from rest_framework.exceptions import APIException, PermissionDenied, Throttled

from config.social import safe_return


class MailUnavailable(APIException):
    status_code = 503


class Conflict(APIException):
    status_code = 409


class AccountAdapter(DefaultAccountAdapter):
    def authenticate(self, request, **credentials):
        user = super().authenticate(request, **credentials)
        if not user or not getattr(request.allauth, "headless", None):
            return user
        if (
            not (user.is_staff or user.is_superuser)
            and EmailAddress.objects.filter(
                user=user, email__iexact=credentials.get("email", "")
            ).exists()
        ):
            return user

    def get_login_stages(self):
        stages = super().get_login_stages()
        # The existing social flows verify the provider principal and
        # deliberately collect no provider email address.
        if not getattr(getattr(self.request, "allauth", None), "headless", None):
            return [
                stage
                for stage in stages
                if stage != "allauth.account.stages.EmailVerificationStage"
            ]
        return stages

    def respond_email_verification_sent(self, request, user):
        if getattr(request.allauth, "headless", None):
            return AuthenticationResponse(request)
        return super().respond_email_verification_sent(request, user)

    def send_mail(self, template_prefix, email, context):
        if not settings.PASSWORD_AUTH_MAIL:
            raise MailUnavailable
        try:
            super().send_mail(template_prefix, email, context)
        except (OSError, SMTPException) as error:
            raise MailUnavailable from error

    def get_login_redirect_url(self, request):
        if getattr(request.allauth, "headless", None):
            return safe_return(getattr(request, "tea_password_return", None))
        return super().get_login_redirect_url(request)


class VerifiedResetRequestInput(RequestPasswordResetInput):
    def clean_email(self):
        email = super().clean_email()
        verified = set(
            EmailAddress.objects.filter(email__iexact=email, verified=True).values_list(
                "user_id", flat=True
            )
        )
        self.users = [
            user
            for user in self.users
            if user.pk in verified
            and user.has_usable_password()
            and not (user.is_staff or user.is_superuser)
        ]
        return email


signup = views.SignupView.as_api_view(client=Client.BROWSER)
sign_in = views.LoginView.as_api_view(client=Client.BROWSER)
reset_password = views.ResetPasswordView.as_api_view(client=Client.BROWSER)
reauthenticate = views.ReauthenticateView.as_api_view(client=Client.BROWSER)


def invoke(view, request):
    response = view(request)
    if response.status_code == 429:
        raise Throttled
    if response.status_code == 409:
        raise Conflict
    if response.status_code == 403:
        raise PermissionDenied
    if response.status_code >= 500:
        raise APIException
    content = json.loads(response.content) if response.content else {}
    return response.status_code, content


def clear_pending_login(request):
    clear_login(request)


@rate_limit(action="reset_password_from_key", limit_get=True)
def inspect_reset_password(request):
    return reset_password(request)
