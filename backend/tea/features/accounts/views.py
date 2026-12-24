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

from tea.models import Identity

from .adapters import LocalGitHubAdapter
from .serializers import SessionSerializer


@require_POST
def login(request, provider):
    if provider not in settings.PROVIDERS:
        raise Http404
    destination = request.POST.get("next")
    if destination not in ("/new-degustation", "/collection", "/"):
        destination = "/"
    service = get_adapter().get_provider(request, provider)
    if provider == "github" and settings.LOCAL_GITHUB_CALLBACK:
        service.oauth2_adapter_class = LocalGitHubAdapter
    if not service.app.client_id or not service.app.secret:
        return redirect("/?signin=retry")
    return service.redirect(request, process="login", next_url=destination)


@extend_schema(responses=SessionSerializer)
@never_cache
@api_view(["GET"])
@permission_classes([AllowAny])
def session(request):
    user = request.user
    data = None
    if user.is_authenticated:
        social = user.socialaccount_set.first()
        identity, _ = Identity.objects.get_or_create(user=user)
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
