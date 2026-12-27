from django.urls import path

from .views import (
    TastingStateView,
    VersionedTrashListView,
    VersionedTrashPurgeView,
)

versioned = [
    path("tastings/<int:pk>/state/", TastingStateView.as_view(), name="v2-state"),
    path("trash/", VersionedTrashListView.as_view(), name="v2-trash"),
    path("trash/purges/", VersionedTrashPurgeView.as_view(), name="v2-purges"),
]
