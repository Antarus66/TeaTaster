from allauth.socialaccount.providers.oauth2.views import OAuth2CallbackView
from django.conf import settings
from django.contrib import admin
from django.db import DatabaseError, connection
from django.db.migrations.executor import MigrationExecutor
from django.http import JsonResponse
from django.urls import path
from django.utils.module_loading import import_string
from drf_spectacular.utils import extend_schema
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)
from rest_framework import serializers
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from tea import identity, sharing, tastings, teas, trash
from tea.wheels import wheel


class Readiness(serializers.Serializer):
    ready = serializers.BooleanField()


@extend_schema(responses={200: Readiness, 503: Readiness}, auth=[])
@api_view(["GET"])
@permission_classes([AllowAny])
def ready(request):
    try:
        executor = MigrationExecutor(connection)
        pending = executor.migration_plan(executor.loader.graph.leaf_nodes())
        if not pending:
            return JsonResponse({"ready": True})
    except DatabaseError:
        pass
    return JsonResponse({"ready": False}, status=503)


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/ready/", ready),
]

if settings.DEBUG:
    urlpatterns += [
        path("api/v1/schema/", SpectacularAPIView.as_view(), name="schema"),
        path("api/v1/swagger/", SpectacularSwaggerView.as_view(url_name="schema")),
        path("api/v1/redoc/", SpectacularRedocView.as_view(url_name="schema")),
    ]


urlpatterns.append(path("accounts/<str:provider>/login/", identity.login))
for provider in settings.PROVIDERS:
    urlpatterns.append(
        path(
            f"accounts/{provider}/login/callback/",
            OAuth2CallbackView.adapter_view(identity.LocalGitHubAdapter)
            if provider == "github" and settings.LOCAL_GITHUB_CALLBACK
            else import_string(
                f"allauth.socialaccount.providers.{provider}.views.oauth2_callback"
            ),
            name=f"{provider}_callback",
        )
    )

urlpatterns += [
    path("api/v1/session/", identity.session),
    path("api/v1/logout/", identity.sign_out),
]

urlpatterns += [
    path("api/v1/wheels/current/", wheel),
    path("api/v1/wheels/<int:pk>/", wheel),
]

urlpatterns += [
    path("api/v1/tea-types/", teas.Types.as_view()),
    path("api/v1/teas/", teas.Collection.as_view()),
    path("api/v1/teas/<int:pk>/", teas.TeaDetail.as_view()),
]

urlpatterns.append(path("api/v1/tastings/", tastings.Tastings.as_view()))
urlpatterns.append(path("api/v1/tastings/<int:pk>/", tastings.Detail.as_view()))

urlpatterns += [
    path("api/v1/trash/", trash.Trash.as_view()),
    path("api/v1/trash/empty/", trash.Empty.as_view()),
    path("api/v1/tastings/<int:pk>/trash/", trash.Move.as_view()),
    path("api/v1/tastings/<int:pk>/restore/", trash.Move.as_view(restore=True)),
]

urlpatterns.append(path("api/v1/tastings/<int:pk>/share/", sharing.Share.as_view()))
urlpatterns.append(
    path("api/v1/public/tastings/<str:token>/", sharing.Public.as_view())
)
