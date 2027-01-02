from django.urls import path

from tea.features.memberships.invitation_urls import versioned

urlpatterns = [
    path("api/v2/" + str(route.pattern), route.callback, name=route.name)
    for route in versioned
]
