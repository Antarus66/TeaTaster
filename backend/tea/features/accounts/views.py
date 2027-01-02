from allauth.socialaccount.adapter import get_adapter
from django.conf import settings
from django.contrib.auth import logout
from django.http import Http404
from django.middleware.csrf import get_token
from django.shortcuts import redirect
from django.views.decorators.http import require_POST
from drf_spectacular.utils import extend_schema
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import APIException, ParseError
from rest_framework.permissions import IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import discovery, present
from config.feature_flags import is_enabled, sign_in_enabled
from config.flag_keys import BROWSER_FLAGS
from config.social import SIGN_IN_RETRY, safe_return
from config.views import V2APIView
from tea.features.memberships.queries import get_membership

from .adapters import local_github_adapter
from .models import Identity
from .serializers import SessionSerializer
from .services import session_provider, start_verification
from .terms.adapters import pending_registration
from .terms.queries import first_password_review

REAUTH_PARAMS = {
    "github": {"prompt": "select_account"},
    "google": {"prompt": "select_account consent"},
    "facebook": {"auth_type": "reauthenticate"},
}


@require_POST
def login(request, provider):
    if not sign_in_enabled(provider):
        raise Http404
    destination = request.POST.get("next")
    service = get_adapter().get_provider(request, provider)
    if adapter := local_github_adapter(provider):
        service.oauth2_adapter_class = adapter
    if not service.app.client_id or not service.app.secret:
        return redirect(SIGN_IN_RETRY)
    if "purpose" in request.POST:
        if (
            request.POST.getlist("next") != ["/account"]
            or len(request.POST.getlist("purpose")) != 1
        ):
            return redirect(SIGN_IN_RETRY)
        challenge = start_verification(request, provider, request.POST["purpose"])
        if not challenge:
            return redirect(SIGN_IN_RETRY)
        return service.redirect(
            request,
            process="login",
            next_url=destination,
            data={"challenge": challenge},
            auth_params=REAUTH_PARAMS[provider].copy(),
        )
    destination = safe_return(destination)
    return service.redirect(request, process="login", next_url=destination)


class SessionUnavailable(APIException):
    status_code = 503
    default_detail = "Session unavailable"


def _session_response(request):
    user = request.user
    data = None
    if user.is_authenticated:
        try:
            identity = Identity.objects.get(user=user)
        except Identity.DoesNotExist as error:
            raise SessionUnavailable from error
        social = user.socialaccount_set.filter(provider__in=settings.PROVIDERS).first()
        membership = get_membership(identity)
        data = {
            "membership": {
                "key": membership.plan.key,
                "name": membership.plan.name,
                "benefits": membership.plan.benefits,
                "ends_at": membership.ends_at,
                "fallback": membership.fallback.name if membership.fallback else None,
            },
            "id": str(identity.pk),
            "name": user.get_full_name()
            or ("" if session_provider(request) == "password" else user.username),
            "image": social.get_avatar_url() if social else None,
            "premium_styles": membership.has_benefit("premium_wheels"),
            "role": "admin" if user.is_staff and user.is_superuser else "member",
        }
    subject_id = data["id"] if data else "guest"
    session_data = {
        "user": data,
        "csrf": get_token(request),
        "feature_flags": {
            key: is_enabled(key, subject_id=subject_id) for key in BROWSER_FLAGS
        },
    }
    return Response(
        present(
            request,
            session_data,
            discovery,
            pending_registration(request),
            first_password_review(request),
            bool(request.session.get("membership_invitation")),
        )
    )


class SessionView(V2APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]
    terms_exempt = True

    def check_permissions(self, request):
        if request.method == "DELETE" and pending_registration(request):
            SessionAuthentication().enforce_csrf(request)
            return
        super().check_permissions(request)

    @extend_schema(
        operation_id="v2_session",
        description=(
            "Read the CSRF token and the current account, or null for a guest. "
            "The admin role requires both staff and superuser status."
        ),
        responses={200: SessionSerializer, **problem_responses(406, 503)},
    )
    def get(self, request):
        return _session_response(request)

    @extend_schema(
        operation_id="v2_delete_session",
        description=(
            "End only the current authenticated session. "
            "Supply the CSRF token and send no body."
        ),
        request=None,
        responses={204: None, **problem_responses(400, 403, 406)},
    )
    def delete(self, request):
        if request.stream is not None:
            raise ParseError
        logout(request)
        return Response(status=204)
