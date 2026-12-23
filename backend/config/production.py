"""Production settings loaded explicitly by the production service commands."""
import os
import secrets

from .deployment import API_KEYS, DATABASE_USERS, credentials, production_host

host = production_host(os.environ)
job = os.environ["TEA_JOB"]
if job == "api":
    inputs = credentials(API_KEYS)
    password = inputs["RUNTIME_PASSWORD"]
elif job == "migrate":
    password = credentials(["MIGRATE_PASSWORD"])["MIGRATE_PASSWORD"]
else:
    raise ValueError("TEA_JOB")

from .settings import *  # noqa: E402,F403

DEBUG = False
SECRET_KEY = inputs["DJANGO_SECRET_KEY"] if job == "api" else secrets.token_urlsafe(48)
MIDDLEWARE.insert(0, "config.ingress.production_ingress")
# The gateway logs one bounded event per request. Never format request data
# or exception text for a second, less restricted destination.
LOGGING["handlers"]["safe"] = {"class": "logging.NullHandler"}
LOGGING["root"] = {"handlers": ["safe"], "level": "WARNING"}
LOGGING["loggers"]["django"] = {"handlers": ["safe"], "propagate": False}
ALLOWED_HOSTS = [host]
LOCAL_GITHUB_CALLBACK = False
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SESSION_COOKIE_SECURE = CSRF_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = CSRF_COOKIE_SAMESITE = "Lax"
DATABASES["default"].update(
    HOST="db", PORT="5432", NAME="tea", USER=DATABASE_USERS[job], PASSWORD=password,
)
if job == "api":
    for provider in PROVIDERS:
        SOCIALACCOUNT_PROVIDERS[provider]["APP"] = {
            "client_id": inputs[provider.upper() + "_ID"],
            "secret": inputs[provider.upper() + "_SECRET"],
        }
