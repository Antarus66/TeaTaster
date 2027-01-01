"""Configure the production service jobs."""

import os
import secrets
from copy import deepcopy

from .deployment import DATABASE_USERS, SDK_KEY_FILE, credentials, production_host
from .managed import configure_database, serving_inputs
from .social import PRODUCTION_PROVIDERS, check_providers

host = production_host(os.environ)
job = os.environ["TEA_JOB"]
if job == "api":
    inputs = serving_inputs(os.environ)
    if os.environ.get("TEA_DATABASE") == "neon":
        from .journal_identity import validate_client

        if not os.environ.get("TEA_REMOVAL_BUCKET"):
            raise ValueError("TEA_REMOVAL_BUCKET")
        validate_client(os.environ)
    password = inputs["RUNTIME_PASSWORD"]
elif job == "migrate":
    password = credentials(["MIGRATE_PASSWORD"])["MIGRATE_PASSWORD"]
elif job == "retention":
    password = credentials(["RUNTIME_PASSWORD"])["RUNTIME_PASSWORD"]
else:
    raise ValueError("TEA_JOB")

# Validate the host and job credentials before loading shared settings.
from . import settings as base  # noqa: E402

BASE_DIR = base.BASE_DIR
INSTALLED_APPS = base.INSTALLED_APPS
MIDDLEWARE = ["config.ingress.production_ingress", *base.MIDDLEWARE]
ROOT_URLCONF = base.ROOT_URLCONF
TEMPLATES = base.TEMPLATES
WSGI_APPLICATION = base.WSGI_APPLICATION
DATABASES = deepcopy(base.DATABASES)
STATIC_ROOT = base.STATIC_ROOT
AUTH_PASSWORD_VALIDATORS = base.AUTH_PASSWORD_VALIDATORS
LANGUAGE_CODE = base.LANGUAGE_CODE
TIME_ZONE = base.TIME_ZONE
USE_I18N = base.USE_I18N
USE_TZ = base.USE_TZ
STATIC_URL = base.STATIC_URL
DEFAULT_AUTO_FIELD = base.DEFAULT_AUTO_FIELD
REST_FRAMEWORK = base.REST_FRAMEWORK
SPECTACULAR_SETTINGS = base.SPECTACULAR_SETTINGS
PROVIDERS = PRODUCTION_PROVIDERS
AUTHENTICATION_BACKENDS = base.AUTHENTICATION_BACKENDS
SOCIALACCOUNT_PROVIDERS = deepcopy(base.SOCIALACCOUNT_PROVIDERS)
SOCIALACCOUNT_ADAPTER = base.SOCIALACCOUNT_ADAPTER
SOCIALACCOUNT_STORE_TOKENS = False
SOCIALACCOUNT_QUERY_EMAIL = False
SOCIALACCOUNT_EMAIL_AUTHENTICATION = base.SOCIALACCOUNT_EMAIL_AUTHENTICATION
SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT = False
ACCOUNT_UNIQUE_EMAIL = base.ACCOUNT_UNIQUE_EMAIL
ACCOUNT_ADAPTER = base.ACCOUNT_ADAPTER
ACCOUNT_LOGIN_METHODS = base.ACCOUNT_LOGIN_METHODS
ACCOUNT_SIGNUP_FIELDS = base.ACCOUNT_SIGNUP_FIELDS
ACCOUNT_EMAIL_VERIFICATION = "mandatory"
ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION = base.ACCOUNT_LOGIN_ON_EMAIL_CONFIRMATION
ACCOUNT_LOGIN_ON_PASSWORD_RESET = base.ACCOUNT_LOGIN_ON_PASSWORD_RESET
HEADLESS_CLIENTS = base.HEADLESS_CLIENTS
HEADLESS_FRONTEND_URLS = {
    key: "https://" + host + link for key, link in base.HEADLESS_FRONTEND_URLS.items()
}
PASSWORD_AUTH = job == "api" and os.getenv("TEA_PASSWORD_AUTH") == "1"
# The production gateway replaces this header with its verified peer.
ALLAUTH_TRUSTED_CLIENT_IP_HEADER = "X-Real-IP" if PASSWORD_AUTH else None
PASSWORD_AUTH_MAIL = PASSWORD_AUTH and os.getenv("TEA_PASSWORD_AUTH_MAIL") == "1"
if PASSWORD_AUTH_MAIL:
    EMAIL_BACKEND = "django.core.mail.backends.smtp.EmailBackend"
    EMAIL_HOST = os.environ["TEA_SMTP_HOST"]
    EMAIL_PORT = int(os.getenv("TEA_SMTP_PORT", "587"))
    EMAIL_HOST_USER = os.environ["TEA_SMTP_USER"]
    EMAIL_HOST_PASSWORD = credentials(["SMTP_PASSWORD"])["SMTP_PASSWORD"]
    DEFAULT_FROM_EMAIL = os.environ["TEA_SMTP_FROM"]
    if not all((EMAIL_HOST, EMAIL_HOST_USER, EMAIL_HOST_PASSWORD, DEFAULT_FROM_EMAIL)):
        raise ValueError("TEA_SMTP")
    EMAIL_USE_TLS = True
    EMAIL_TIMEOUT = 10
LOGIN_REDIRECT_URL = base.LOGIN_REDIRECT_URL
MESSAGE_STORAGE = base.MESSAGE_STORAGE
LOGGING = deepcopy(base.LOGGING)

DEBUG = False
# Keep the reference artwork out of new offers pending permission.
EXCLUDED_WHEEL_KEYS = ("room",)
FACEBOOK_LAUNCHDARKLY = True
FEATURE_FLAG_SDK_KEY = inputs.get(SDK_KEY_FILE, "") if job == "api" else ""
FEATURE_FLAGS_FILE = ""
SECRET_KEY = inputs["DJANGO_SECRET_KEY"] if job == "api" else secrets.token_urlsafe(48)
# The gateway logs one bounded event. Suppress other request logs.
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
    NAME="tea",
    USER=DATABASE_USERS["api" if job == "retention" else job],
    PASSWORD=password,
)
configure_database(DATABASES["default"], os.environ)
if job == "api":
    for provider in PROVIDERS:
        SOCIALACCOUNT_PROVIDERS[provider]["APP"] = {
            "client_id": inputs[provider.upper() + "_ID"],
            "secret": inputs[provider.upper() + "_SECRET"],
        }
    check_providers(SOCIALACCOUNT_PROVIDERS, PROVIDERS)
