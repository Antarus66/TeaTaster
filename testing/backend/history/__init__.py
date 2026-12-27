"""Mount protected v1 routes for mixed-version tests only."""

from django.conf import settings


def install():
    if settings.SECRET_KEY != "verification-only" or not settings.DEBUG:
        raise RuntimeError("Only a disposable test stack can mount history.")
    settings.ROOT_URLCONF = "history.urls"
    settings.MIDDLEWARE = [
        "history.cache.select_policy"
        if name == "config.private_cache.private_cache"
        else name
        for name in settings.MIDDLEWARE
    ]
