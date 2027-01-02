from django.urls import include, path

from tea.features.accounts.data.urls import versioned as rights
from tea.features.accounts.terms.urls import versioned as terms
from tea.features.accounts.urls import versioned as accounts
from tea.features.collection.urls import versioned as collection
from tea.features.memberships.urls import versioned as memberships
from tea.features.memberships.urls.invitations import (
    versioned as membership_invitations,
)
from tea.features.sharing.urls import versioned as sharing
from tea.features.tastings.trash.urls import versioned as trash
from tea.features.tastings.urls import versioned as tastings
from tea.features.wheels.urls import versioned as wheels

urlpatterns = [
    path("", include("tea.features.accounts.urls")),
    path(
        "api/v2/",
        include(
            wheels
            + accounts
            + terms
            + rights
            + memberships
            + membership_invitations
            + collection
            + tastings
            + sharing
            + trash
        ),
    ),
]
