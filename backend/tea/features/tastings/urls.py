from django.urls import path

from .views import TastingDetailView, TastingListCreateView

urlpatterns = [
    path("api/v1/tastings/", TastingListCreateView.as_view()),
    path(
        "api/v1/tastings/<int:pk>/",
        TastingDetailView.as_view(),
        name="tasting-detail",
    ),
]
