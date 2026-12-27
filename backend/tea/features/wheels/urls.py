from django.urls import path

from .views import CurrentWheelView, PinnedWheelView

versioned = [
    path("wheels/current/", CurrentWheelView.as_view(), name="v2-current-wheel"),
    path("wheels/<int:pk>/", PinnedWheelView.as_view(), name="v2-pinned-wheel"),
]
