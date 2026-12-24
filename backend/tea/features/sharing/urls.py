from django.urls import path

from .views import PublicTastingView, ShareManagementView

urlpatterns = [
    path("api/v1/tastings/<int:pk>/share/", ShareManagementView.as_view()),
    path("api/v1/public/tastings/<str:token>/", PublicTastingView.as_view()),
]
