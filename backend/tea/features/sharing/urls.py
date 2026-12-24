from django.urls import path

from tea import sharing

urlpatterns = [
    path("api/v1/tastings/<int:pk>/share/", sharing.Share.as_view()),
    path("api/v1/public/tastings/<str:token>/", sharing.Public.as_view()),
]
