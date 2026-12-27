from django.urls import path

from .views import (
    PublicTastingResourceView,
    SharingResourceView,
)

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
