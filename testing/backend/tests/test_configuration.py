"""Exercise production settings in fresh standard-library processes."""

import json
import os
import subprocess
import sys
import unittest
from copy import deepcopy
from importlib import import_module
from pathlib import Path
from unittest.mock import patch

BACKEND = Path(__file__).resolve().parents[3] / "backend"
HOST = "tea.example.org"
SUPPORTED = ("github", "google", "facebook")
ENABLED = ("github",)
PERMISSIONS = {
    "github": {"SCOPE": []},
    "google": {"SCOPE": ["profile"]},
    "facebook": {"SCOPE": [], "FIELDS": ["id", "first_name", "last_name"]},
}
API_KEYS = (
    "RUNTIME_PASSWORD",
    "DJANGO_SECRET_KEY",
    "GITHUB_ID",
    "GITHUB_SECRET",
)
MUTABLE = ("MIDDLEWARE", "LOGGING", "DATABASES", "SOCIALACCOUNT_PROVIDERS")
MIDDLEWARE = [
    "config.ingress.production_ingress",
    "config.private_cache.private_cache",
    "django.middleware.security.SecurityMiddleware",
    "whitenoise.middleware.WhiteNoiseMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    "allauth.account.middleware.AccountMiddleware",
]
LOGGING = {
    "version": 1,
    "disable_existing_loggers": False,
    "filters": {"private": {"()": "config.redaction.PrivatePaths"}},
    "handlers": {"safe": {"class": "logging.NullHandler"}},
    "root": {"handlers": ["safe"], "level": "WARNING"},
    "loggers": {
        "django": {"handlers": ["safe"], "propagate": False},
        **{
            name: {"handlers": ["safe"], "propagate": False, "level": "WARNING"}
            for name in ("django.request", "django.server", "django.security")
        },
    },
}


def synthetic(key):
    return "only-for-settings-tests-" * 3 + key


def block_private_reads(event, args):
    if event == "open" and isinstance(args[0], (bytes, str)):
        path = Path(os.fsdecode(args[0])).resolve()
        if path.name.startswith(".env") or Path("/run/secrets") in path.parents:
            raise PermissionError("configuration fixture cannot read private files")


def expected(job):
    api = job == "api"
    return {
        "ALLOWED_HOSTS": [HOST],
        "DEBUG": False,
        "LOCAL_GITHUB_CALLBACK": False,
        "MIDDLEWARE": MIDDLEWARE,
        "LOGGING": LOGGING,
        "SECURE_PROXY_SSL_HEADER": ("HTTP_X_FORWARDED_PROTO", "https"),
        "SESSION_COOKIE_SECURE": True,
        "CSRF_COOKIE_SECURE": True,
        "SESSION_COOKIE_HTTPONLY": True,
        "SESSION_COOKIE_SAMESITE": "Lax",
        "CSRF_COOKIE_SAMESITE": "Lax",
        "DATABASES": {
            "default": {
                "ENGINE": "django.db.backends.postgresql",
                "HOST": "db",
                "PORT": "5432",
                "USER": "tea_runtime" if api else "tea_migrate",
                "PASSWORD": synthetic(
                    "RUNTIME_PASSWORD" if api else "MIGRATE_PASSWORD"
                ),
                "NAME": "tea",
                "OPTIONS": {"connect_timeout": 2},
            }
        },
        "SOCIALACCOUNT_STORE_TOKENS": False,
        "SOCIALACCOUNT_QUERY_EMAIL": False,
        "SOCIALACCOUNT_EMAIL_AUTHENTICATION": False,
        "SOCIALACCOUNT_EMAIL_AUTHENTICATION_AUTO_CONNECT": False,
        "SOCIALACCOUNT_PROVIDERS": {
            name: {
                **PERMISSIONS[name],
                "APP": {
                    "client_id": synthetic(name.upper() + "_ID") if api else "",
                    "secret": synthetic(name.upper() + "_SECRET") if api else "",
                },
            }
            for name in ENABLED
        },
        "PROVIDERS": ENABLED,
    }


def changed(module, baseline):
    return [key for key, value in baseline.items() if getattr(module, key) != value]


def snapshot(base):
    return {name: deepcopy(getattr(base, name)) for name in MUTABLE}


def successful_import(job, reads):
    base = import_module("config.settings")
    before = snapshot(base)
    prod = import_module("config.production")
    deployment = import_module("config.deployment")
    social = import_module("config.social")
    prefix = "allauth.socialaccount.providers."
    apps = tuple(
        app.removeprefix(prefix)
        for app in prod.INSTALLED_APPS
        if app.startswith(prefix)
    )
    result = {
        "mutated": changed(base, before),
        "effective": changed(prod, expected(job)),
        "preflight": changed(deployment, {"PROVIDERS": ENABLED, "API_KEYS": API_KEYS}),
    }
    keys = API_KEYS if job == "api" else ("MIGRATE_PASSWORD",)
    checks = {
        "local inventory": social.PROVIDERS == SUPPORTED,
        "release policy": social.PRODUCTION_PROVIDERS == ENABLED,
        "social apps": apps == ENABLED,
        "mounts": deployment.MOUNTS[job] == keys,
        "credential scope": tuple(reads) == keys,
        "secret source": prod.SECRET_KEY == synthetic("DJANGO_SECRET_KEY")
        if job == "api"
        else len(prod.SECRET_KEY) >= 50
        and prod.SECRET_KEY != synthetic("DJANGO_SECRET_KEY"),
    }
    result["effective"].extend(name for name, valid in checks.items() if not valid)
    # Mutating nested job settings later must leave the base isolated.
    after = snapshot(base)
    prod.MIDDLEWARE.clear()
    prod.LOGGING["loggers"]["django.request"]["handlers"].clear()
    prod.DATABASES["default"]["OPTIONS"].clear()
    prod.SOCIALACCOUNT_PROVIDERS["github"]["APP"].clear()
    result["shared"] = changed(base, after)
    return result


def probe(failure):
    sys.path.insert(0, str(BACKEND))
    sys.addaudithook(block_private_reads)
    reads = []

    def read_secret(path):
        reads.append(path.name)
        if path.parent != Path("/run/secrets") or failure:
            raise PermissionError
        return synthetic(path.name) + "\n"

    with patch.object(Path, "read_text", read_secret):
        if not failure:
            return successful_import(os.environ["TEA_JOB"], reads)
        try:
            import_module("config.production")
        except ValueError as error:
            return {
                "first_error": str(error) == failure,
                "no_base": "config.settings" not in sys.modules,
                "scope": reads == ([failure] if failure.endswith("_PASSWORD") else []),
            }
        return {}


def run_probe(job, failure=""):
    env = {
        "DJANGO_SETTINGS_MODULE": "config.production",
        "TEA_JOB": job,
        "TEA_AUTH_GITHUB": "0",
        "TEA_AUTH_GOOGLE": "1",
        "TEA_AUTH_FACEBOOK": "invalid",
        "GOOGLE_ID": synthetic("GOOGLE_ID"),
        "GOOGLE_SECRET": synthetic("GOOGLE_SECRET"),
        "FACEBOOK_ID": synthetic("FACEBOOK_ID"),
        "FACEBOOK_SECRET": synthetic("FACEBOOK_SECRET"),
        "PUBLIC_ORIGIN": "https://" + HOST
        if failure != "PUBLIC_ORIGIN"
        else "http://bad",
    }
    result = subprocess.run(
        [sys.executable, "-I", "-B", "-S", __file__, failure],
        env=env,
        cwd=BACKEND,
        capture_output=True,
        text=True,
        timeout=15,
    )
    if result.returncode:
        raise AssertionError("isolated settings import failed, output redacted")
    return json.loads(result.stdout)


class ConfigurationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        super().setUpClass()
        cls.results = {job: run_probe(job) for job in ("api", "migrate")}

    def test_base_settings_are_isolated(self):
        for job, result in self.results.items():
            differences = {key: result[key] for key in ("mutated", "shared")}
            with self.subTest(job=job):
                self.assertEqual(differences, {"mutated": [], "shared": []})

    def test_effective_job_settings_and_secret_scope(self):
        for job, result in self.results.items():
            with self.subTest(job=job):
                self.assertEqual(result["effective"], [])
                self.assertEqual(result["preflight"], [])

    def test_managed_inputs_exclude_disabled_credentials(self):
        with patch.object(sys, "path", [str(BACKEND), *sys.path]):
            managed = import_module("config.managed")
        values = {
            "TEA_DATABASE": "neon",
            "TEA_SECRET_SOURCE": "lightsail",
            **{"TEA_INPUT_" + key: synthetic(key) for key in API_KEYS},
        }
        self.assertEqual(set(managed.serving_inputs(values)), set(API_KEYS))
        for field in ("GOOGLE_ID", "GOOGLE_SECRET", "FACEBOOK_ID", "FACEBOOK_SECRET"):
            with (
                self.subTest(field=field),
                self.assertRaisesRegex(ValueError, "TEA_SECRET_SOURCE"),
            ):
                managed.serving_inputs(
                    values | {"TEA_INPUT_" + field: synthetic(field)}
                )

    def test_validation_precedes_shared_import(self):
        for failure in (
            "PUBLIC_ORIGIN",
            "TEA_JOB",
            "RUNTIME_PASSWORD",
            "MIGRATE_PASSWORD",
        ):
            job = {"RUNTIME_PASSWORD": "api", "MIGRATE_PASSWORD": "migrate"}.get(
                failure, "bad"
            )
            with self.subTest(failure=failure):
                self.assertEqual(
                    run_probe(job, failure),
                    {"first_error": True, "no_base": True, "scope": True},
                )


if __name__ == "__main__":
    print(json.dumps(probe(sys.argv[1])))
