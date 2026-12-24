from django.urls import path

from .views import TastingMoveView, TrashListView, TrashPurgeView

urlpatterns = [
    path("api/v1/trash/", TrashListView.as_view()),
    path("api/v1/trash/empty/", TrashPurgeView.as_view()),
    path("api/v1/tastings/<int:pk>/trash/", TastingMoveView.as_view()),
    path("api/v1/tastings/<int:pk>/restore/", TastingMoveView.as_view(restore=True)),
]
