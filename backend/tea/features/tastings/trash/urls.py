from django.urls import path

from .views import (
    TastingMoveView,
    TastingStateView,
    TrashListView,
    TrashPurgeView,
    VersionedTrashListView,
    VersionedTrashPurgeView,
)

urlpatterns = [
    path("api/v1/trash/", TrashListView.as_view()),
    path("api/v1/trash/empty/", TrashPurgeView.as_view()),
    path("api/v1/tastings/<int:pk>/trash/", TastingMoveView.as_view()),
    path("api/v1/tastings/<int:pk>/restore/", TastingMoveView.as_view(restore=True)),
]

versioned = [
    path("tastings/<int:pk>/state/", TastingStateView.as_view(), name="v2-state"),
    path("trash/", VersionedTrashListView.as_view(), name="v2-trash"),
    path("trash/purges/", VersionedTrashPurgeView.as_view(), name="v2-purges"),
]
