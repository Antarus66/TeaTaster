from django.urls import include, path

urlpatterns = [
    path("", include("tea.features.accounts.urls")),
    path("", include("tea.features.wheels.urls")),
    path("", include("tea.features.collection.urls")),
    path("", include("tea.features.tastings.urls")),
    path("", include("tea.features.tastings.trash.urls")),
    path("", include("tea.features.sharing.urls")),
]
