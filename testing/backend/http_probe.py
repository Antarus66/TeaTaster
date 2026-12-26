"""Run inside an isolated API job. Only synthetic data may enter."""

import json
import os
import random
import secrets
import time
import uuid
from datetime import UTC, datetime

import django
from django.conf import settings
from django.core.management import call_command
from django.urls import URLResolver, get_resolver, resolve, reverse
from django.utils import timezone

BASE = "/api/v1/"


def configure():
    # Keep repeatable clocks and entropy inside this one test process.
    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
    django.setup()
    if settings.SECRET_KEY != "verification-only" or not settings.DEBUG:
        raise RuntimeError("Use a disposable verification stack.")
    fixed = datetime(2026, 12, 20, 12, tzinfo=UTC)
    time.time = fixed.timestamp
    timezone.now = lambda: fixed
    generator = random.Random(396)
    secrets.choice = generator.choice
    secrets.token_bytes = generator.randbytes
    os.urandom = generator.randbytes
    call_command("seed_wheel", verbosity=0)


def routes(resolver, prefix=""):
    for entry in resolver.url_patterns:
        route = prefix + str(entry.pattern)
        if isinstance(entry, URLResolver):
            yield from routes(entry, route)
        else:
            yield route, entry.name, sorted(entry.pattern.converters)


class Transcript:
    def __init__(self):
        self.cases = {}
        self.operations = set()

    def send(
        self, client, method, path, expected=None, data=None, *, case="", **headers
    ):
        if not path.startswith("/"):
            path = BASE + path
        clean = path.split("?")[0]
        name = f"{len(self.cases):03} {case or method.upper()}"
        if clean.endswith("/"):
            match = resolve(clean)
            route = "/" + match.route
            if expected and expected < 400 and route.startswith(BASE):
                self.operations.add((method, route))
        response = getattr(client, method)(path, data, format="json", **headers)
        if expected is not None and response.status_code != expected:
            raise AssertionError((name, expected, response.status_code))
        body = response.content.decode()
        self.cases[name] = {
            "status": response.status_code,
            "headers": dict(response.items()),
            "cookies": response.cookies.output(),
            "body": body,
        }
        if body and response.get("Content-Type", "").startswith("application/json"):
            return response.json()
        return None

    def metadata(self, guest, owner, foreign, paths):
        for path in paths:
            if path == "tastings/":
                self.send(owner, "get", path, 200)
            for method in ("head", "options", "put"):
                self.send(owner, method, path, case=f"owner {method}")
            for client in (guest, foreign):
                self.send(client, "get", path)
            self.send(owner, "get", path.rstrip("/"))
            self.send(owner, "get", path, HTTP_ACCEPT="application/xml")

    def exercise(self):
        from django.contrib.auth.models import User
        from rest_framework.test import APIClient

        from tea.models import CatalogNode, Head, TeaType

        owner, foreign, guest = APIClient(), APIClient(), APIClient()
        account = User.objects.create_user("owner")
        owner.force_login(account)
        foreign.force_login(User.objects.create_user("other"))
        send = self.send
        send(guest, "get", "ready/", 200)
        send(guest, "get", "session/", 200)
        send(owner, "get", "session/", 200)
        send(owner, "get", "session/", 200)
        send(owner, "get", "tea-types/", 200)
        version = Head.objects.get(pk=1).current_id
        wheel = f"wheels/{version}/"
        send(guest, "get", "wheels/current/", 200)
        send(guest, "get", wheel, 200)
        send(guest, "get", "wheels/99999/", 404)
        tea_data = {"name": "Morning", "type": TeaType.objects.first().pk, "year": None}
        send(guest, "post", "teas/", data=tea_data)
        for bad in ({"id": 2}, {"year": 0}, {"unexpected": True}):
            send(owner, "post", "teas/", 400, tea_data | bad)
        tea = send(owner, "post", "teas/", 201, tea_data)
        tea_path = f"teas/{tea['id']}/"
        send(owner, "get", "teas/", 200)
        send(owner, "get", "teas/?cursor=invalid", 400)
        send(owner, "get", tea_path, 200)
        send(owner, "patch", tea_path, 200, {"year": 2024})
        send(foreign, "patch", tea_path, 404, {"year": 2023})
        leaf = str(CatalogNode.objects.get(seed="lemon").pk)
        body = {
            "draft_id": str(uuid.uuid4()),
            "started_at": "2026-01-02T03:04:05Z",
            "wheel": version,
            "tea": tea["id"],
            "notes": "Owner only",
            "tracking": True,
            "groups": [{"number": 1, "picks": [leaf], "intensities": {leaf: 4}}],
        }
        for bad in (
            {"draft_id": "broken"},
            {"tracking": 1},
            {"wheel": 99999},
            {"groups": []},
        ):
            send(owner, "post", "tastings/", 400, body | bad)
        send(foreign, "post", "tastings/", 400, body)
        receipt = send(owner, "post", "tastings/", 201, body)
        send(owner, "post", "tastings/", 200, body)
        send(owner, "post", "tastings/", 409, body | {"rating": 2})
        item = f"tastings/{receipt['id']}/"
        send(owner, "get", "tastings/", 200)
        send(owner, "get", "tastings/?zone=invalid", 400)
        send(owner, "get", item, 200)
        send(owner, "patch", item, 200, {"rating": 4})
        send(owner, "patch", item, 400, {"groups": [{"number": 5, "weight": 1}]})
        send(foreign, "patch", item, 404, {"rating": 2})
        share = item + "share/"
        send(owner, "get", share, 200)
        send(foreign, "post", share, 404)
        link = send(owner, "post", share, 200)
        send(owner, "post", share, 200)
        public = "public/tastings/" + link["path"].split("/")[-1] + "/"
        send(guest, "get", public, 200)
        send(owner, "patch", share, 409, {"include_notes": True})
        current = send(
            owner,
            "patch",
            share,
            200,
            {"include_notes": True},
            HTTP_X_SHARE_REVISION=link["revision"],
        )
        send(guest, "get", public, 200)
        send(owner, "delete", share, 409, HTTP_X_SHARE_REVISION=link["revision"])
        send(owner, "delete", share, 200, HTTP_X_SHARE_REVISION=current["revision"])
        send(guest, "get", public, 404)
        self.metadata(
            guest,
            owner,
            foreign,
            [
                "session/",
                "logout/",
                "ready/",
                wheel,
                "wheels/current/",
                "tea-types/",
                "teas/",
                tea_path,
                "tastings/",
                item,
                share,
                public,
                item + "trash/",
                item + "restore/",
                "trash/",
                "trash/empty/",
            ],
        )
        send(foreign, "post", item + "trash/", 404)
        send(owner, "post", item + "trash/", 204)
        send(owner, "get", "trash/", 200)
        send(owner, "get", "trash/?cursor=bad", 400)
        send(owner, "post", item + "restore/", 204)
        send(owner, "post", item + "trash/", 204)
        send(owner, "post", "trash/empty/", 400, {"ids": [True]})
        send(owner, "post", "trash/empty/", 204, {"ids": [receipt["id"]]})
        send(owner, "get", item, 404)
        send(owner, "patch", tea_path, 200, {"archive": True})
        send(owner, "get", "teas/?archived=true", 200)
        csrf = APIClient(enforce_csrf_checks=True)
        csrf.force_login(account)
        token = send(csrf, "get", "session/", 200)["csrf"]
        send(csrf, "post", "logout/", 403)
        send(csrf, "post", "logout/", 204, HTTP_X_CSRFTOKEN=token)
        send(csrf, "get", "session/", 200)
        for name in settings.PROVIDERS:
            send(guest, "get", reverse(f"{name}_callback") + "?error=access_denied")
            send(guest, "post", f"/accounts/{name}/login/")
        for route in ["swagger/", "redoc/", "/admin/", "/admin/login/"]:
            send(guest, "get", route)


def run():
    from django.apps import apps

    transcript = Transcript()
    transcript.exercise()
    inventory = {}
    for model in apps.get_app_config("tea").get_models():
        inventory[model._meta.label] = list(model.objects.order_by("pk").values())
    return {
        "routes": list(routes(get_resolver())),
        "reverse": {
            name: reverse(name)
            for name in [
                "schema",
                "admin:index",
                "admin:tea_tea_changelist",
                *(f"{name}_callback" for name in settings.PROVIDERS),
            ]
        },
        "operations": sorted(transcript.operations),
        "requests": transcript.cases,
        "database": inventory,
    }


if __name__ == "__main__":
    configure()
    print(json.dumps(run(), default=str))
