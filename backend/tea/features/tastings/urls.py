from django.urls import path

from .views import (
    VersionedTastingDetailView,
    VersionedTastingListView,
)

versioned = [
    path("tastings/", VersionedTastingListView.as_view(), name="v2-tastings"),
    path(
        "tastings/<int:pk>/",
        VersionedTastingDetailView.as_view(),
        name="v2-tasting-detail",
    ),
]
