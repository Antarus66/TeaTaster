from django.urls import path

from .views import (
    PublicTastingResourceView,
    PublicTastingView,
    ShareManagementView,
    SharingResourceView,
)

urlpatterns = [
    path("api/v1/tastings/<int:pk>/share/", ShareManagementView.as_view()),
    path("api/v1/public/tastings/<str:token>/", PublicTastingView.as_view()),
]

versioned = [
    path(
        "tastings/<int:pk>/sharing/", SharingResourceView.as_view(), name="v2-sharing"
    ),
    path(
        "public/tastings/<str:token>/",
        PublicTastingResourceView.as_view(),
        name="v2-public-tasting",
    ),
]
