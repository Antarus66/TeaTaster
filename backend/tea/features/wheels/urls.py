from django.urls import path

from .views import wheel

urlpatterns = [
    path("api/v1/wheels/current/", wheel),
    path("api/v1/wheels/<int:pk>/", wheel),
]
