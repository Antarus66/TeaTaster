from allauth.socialaccount.adapter import get_adapter
from django.conf import settings
from django.contrib.auth import logout
from django.http import Http404
from django.middleware.csrf import get_token
from django.shortcuts import redirect
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST
from drf_spectacular.utils import extend_schema
from rest_framework.decorators import api_view, permission_classes
from rest_framework.exceptions import APIException, ParseError
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly
from rest_framework.response import Response

from config.contracts import problem_responses
from config.controls import discovery, present
from config.social import SIGN_IN_RETRY
from config.views import V2APIView

from .adapters import local_github_adapter
from .models import Identity
from .serializers import SessionSerializer


@require_POST
def login(request, provider):
    if provider not in settings.PROVIDERS:
        raise Http404
    destination = request.POST.get("next")
    if destination not in ("/new-degustation", "/collection", "/"):
        destination = "/"
    service = get_adapter().get_provider(request, provider)
    if adapter := local_github_adapter(provider):
        service.oauth2_adapter_class = adapter
    if not service.app.client_id or not service.app.secret:
        return redirect(SIGN_IN_RETRY)
    return service.redirect(request, process="login", next_url=destination)


class SessionUnavailable(APIException):
    status_code = 503
    default_detail = "Session unavailable"


def _session_response(request, *, versioned=False):
    user = request.user
    data = None
    if user.is_authenticated:
        try:
            identity = Identity.objects.get(user=user)
        except Identity.DoesNotExist as error:
            raise SessionUnavailable from error
        social = user.socialaccount_set.first()
        data = {
            "id": str(identity.pk),
            "name": user.get_full_name() or user.username,
            "image": social.get_avatar_url() if social else None,
            "role": "admin" if user.is_staff and user.is_superuser else "member",
        }
    session_data = {"user": data, "csrf": get_token(request)}
    return Response(
        present(request, session_data, discovery) if versioned else session_data
    )


def _end_session(request):
    logout(request)
    return Response(status=204)


@extend_schema(responses=SessionSerializer)
@never_cache
@api_view(["GET", "HEAD"])
@permission_classes([AllowAny])
def session(request):
    return _session_response(request)


@extend_schema(request=None, responses={204: None})
@api_view(["POST"])
def sign_out(request):
    return _end_session(request)


class SessionView(V2APIView):
    permission_classes = [IsAuthenticatedOrReadOnly]

    @extend_schema(
        operation_id="v2_session",
        description=(
            "Read the CSRF token and the current account, or null for a guest. "
            "The admin role requires both staff and superuser status."
        ),
        responses={200: SessionSerializer, **problem_responses(406, 503)},
    )
    def get(self, request):
        return _session_response(request, versioned=True)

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
        return _end_session(request)
