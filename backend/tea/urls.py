from django.urls import include, path

from tea.features.accounts.urls import versioned as accounts
from tea.features.collection.urls import versioned as collection
from tea.features.sharing.urls import versioned as sharing
from tea.features.tastings.trash.urls import versioned as trash
from tea.features.tastings.urls import versioned as tastings
from tea.features.wheels.urls import versioned as wheels

urlpatterns = [
    path("", include("tea.features.accounts.urls")),
    path("", include("tea.features.wheels.urls")),
    path("", include("tea.features.collection.urls")),
    path("", include("tea.features.tastings.urls")),
    path("", include("tea.features.tastings.trash.urls")),
    path("", include("tea.features.sharing.urls")),
    path(
        "api/v2/", include(wheels + accounts + collection + tastings + sharing + trash)
    ),
]
