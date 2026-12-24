from django.urls import path

from tea import teas

urlpatterns = [
    path("api/v1/tea-types/", teas.Types.as_view()),
    path("api/v1/teas/", teas.Collection.as_view()),
    path("api/v1/teas/<int:pk>/", teas.TeaDetail.as_view()),
]
