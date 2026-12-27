"""Expose the Django WSGI application."""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")

application = get_wsgi_application()

if os.environ["DJANGO_SETTINGS_MODULE"] == "config.production":
    from django.db import connections

    from .health import database_is_ready
    from .liveness import admit

    try:
        application = admit(application, database_is_ready)
    finally:
        connections.close_all()
