"""Append only historical product patterns to the real application."""

from protected.accounts.urls import urlpatterns as accounts
from protected.collection.urls import urlpatterns as collection
from protected.sharing.urls import urlpatterns as sharing
from protected.tastings.trash.urls import urlpatterns as trash
from protected.tastings.urls import urlpatterns as tastings
from protected.wheels.urls import urlpatterns as wheels

from config.urls import urlpatterns as production

legacy = [
    route
    for group in (accounts, collection, sharing, trash, tastings, wheels)
    for route in group
    if str(route.pattern).startswith("api/v1/")
]
if len(legacy) != 15:
    raise ValueError("Check the archived product route inventory.")
urlpatterns = [*production, *legacy]
