from allauth.core.exceptions import ImmediateHttpResponse
from allauth.socialaccount.adapter import DefaultSocialAccountAdapter, get_adapter
from allauth.socialaccount.providers.github.views import GitHubOAuth2Adapter
from django.conf import settings
from django.contrib.auth import logout
from django.http import Http404
from django.middleware.csrf import get_token
from django.shortcuts import redirect
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_POST
from drf_spectacular.utils import extend_schema
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .models import Identity


class LocalGitHubAdapter(GitHubOAuth2Adapter):
    """Use the same redirect URI at authorization and token exchange."""

    def get_callback_url(self, request, app):
        if settings.LOCAL_GITHUB_CALLBACK and request.get_host() == "localhost:8080":
            return "http://localhost:3000/api/auth/callback/github"
        return super().get_callback_url(request, app)


class Adapter(DefaultSocialAccountAdapter):
    def on_authentication_error(self, request, provider, **kwargs):
        raise ImmediateHttpResponse(redirect("/?signin=retry"))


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


class Account(serializers.Serializer):
    id = serializers.UUIDField()
    name = serializers.CharField()
    image = serializers.CharField(allow_null=True)
    role = serializers.ChoiceField(["admin", "member"])


class Session(serializers.Serializer):
    user = Account(allow_null=True)
    csrf = serializers.CharField()


@extend_schema(responses=Session)
@never_cache
@api_view(["GET"])
@permission_classes([AllowAny])
def session(request):
    user = request.user
    data = None
    if user.is_authenticated:
        social = user.socialaccount_set.first()
        data = {
            "id": str(Identity.objects.get_or_create(user=user)[0].pk),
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


def owned(request, queryset, field="owner"):
    if not request.user.is_authenticated:
        return queryset.none()
    return queryset.filter(**{field: request.user})
