from django.urls import path

from tea import tastings

urlpatterns = [
    path("api/v1/tastings/", tastings.Tastings.as_view()),
    path("api/v1/tastings/<int:pk>/", tastings.Detail.as_view()),
]
