from django.urls import path

from .views import (
    TeaResourceView,
    TeasResourceView,
    TeaTypesResourceView,
)

versioned = [
    path("tea-types/", TeaTypesResourceView.as_view(), name="v2-tea-types"),
    path("teas/", TeasResourceView.as_view(), name="v2-teas"),
    path("teas/<int:pk>/", TeaResourceView.as_view(), name="v2-tea-detail"),
]
