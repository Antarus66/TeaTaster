from django.urls import path

from tea import trash

urlpatterns = [
    path("api/v1/trash/", trash.Trash.as_view()),
    path("api/v1/trash/empty/", trash.Empty.as_view()),
    path("api/v1/tastings/<int:pk>/trash/", trash.Move.as_view()),
    path("api/v1/tastings/<int:pk>/restore/", trash.Move.as_view(restore=True)),
]
