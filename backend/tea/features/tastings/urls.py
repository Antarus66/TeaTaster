from django.urls import path

from .views import (
    TastingDetailView,
    TastingListCreateView,
    VersionedTastingDetailView,
    VersionedTastingListView,
)

urlpatterns = [
    path("api/v1/tastings/", TastingListCreateView.as_view()),
    path(
        "api/v1/tastings/<int:pk>/",
        TastingDetailView.as_view(),
        name="tasting-detail",
    ),
]

versioned = [
    path("tastings/", VersionedTastingListView.as_view(), name="v2-tastings"),
    path(
        "tastings/<int:pk>/",
        VersionedTastingDetailView.as_view(),
        name="v2-tasting-detail",
    ),
]
