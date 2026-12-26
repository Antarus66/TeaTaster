from django.urls import path

from .views import TeaDetailView, TeaListCreateView, TeaTypeListView

urlpatterns = [
    path("api/v1/tea-types/", TeaTypeListView.as_view()),
    path("api/v1/teas/", TeaListCreateView.as_view()),
    path("api/v1/teas/<int:pk>/", TeaDetailView.as_view(), name="tea-detail"),
]
