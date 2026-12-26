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
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.social import SIGN_IN_RETRY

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


@extend_schema(responses=SessionSerializer)
@never_cache
@api_view(["GET", "HEAD"])
@permission_classes([AllowAny])
def session(request):
    user = request.user
    data = None
    if user.is_authenticated:
        try:
            identity = Identity.objects.get(user=user)
        except Identity.DoesNotExist:
            return Response({"detail": "Session unavailable"}, status=503)
        social = user.socialaccount_set.first()
        data = {
            "id": str(identity.pk),
            "name": user.get_full_name() or user.username,
            "image": social.get_avatar_url() if social else None,
            "role": "admin" if user.is_staff and user.is_superuser else "member",
        }
    return Response({"user": data, "csrf": get_token(request)})


@extend_schema(request=None, responses={204: None})
@api_view(["POST"])
def sign_out(request):
    logout(request)
    return Response(status=204)
