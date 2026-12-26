from django.urls import path

from .views import (
    TeaDetailView,
    TeaListCreateView,
    TeaResourceView,
    TeasResourceView,
    TeaTypeListView,
    TeaTypesResourceView,
)

urlpatterns = [
    path("api/v1/tea-types/", TeaTypeListView.as_view()),
    path("api/v1/teas/", TeaListCreateView.as_view()),
    path("api/v1/teas/<int:pk>/", TeaDetailView.as_view(), name="tea-detail"),
]

versioned = [
    path("tea-types/", TeaTypesResourceView.as_view(), name="v2-tea-types"),
    path("teas/", TeasResourceView.as_view(), name="v2-teas"),
    path("teas/<int:pk>/", TeaResourceView.as_view(), name="v2-tea-detail"),
]
