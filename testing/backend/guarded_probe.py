"""Append to the frozen probe in disposable processes only."""

import os
import random
import secrets
import uuid


def install(guarded, transcript):
    from django.apps import apps

    # Generating a second identity at login must not perturb the clock,
    # cookies, CSRF, draft UUIDs or share revisions.
    sequence = iter(uuid.UUID(int=i, version=4) for i in range(1, 10))
    field = apps.get_model("tea", "Identity")._meta.get_field("id")
    field.default = lambda: next(sequence)
    field.__dict__.pop("_get_default", None)
    os.urandom = random.Random(427).randbytes
    if not guarded:
        return

    tasting = apps.get_model("tea", "Tasting")
    original = transcript.send

    def send(self, client, method, path, expected=None, data=None, **headers):
        if path.endswith("/share/") and method == "post" and expected == 200:
            headers["HTTP_X_SHARE_REVISION"] = str(tasting.objects.get().share_revision)
        if path.endswith("/share/") and method == "patch" and expected == 409:
            headers["HTTP_X_SHARE_REVISION"] = str(uuid.UUID(int=0))
        if path == "trash/empty/" and expected == 204:
            data = data | {
                "entry_versions": {
                    str(row.pk): str(row.entry_version)
                    for row in tasting.objects.filter(pk__in=data["ids"])
                }
            }
        # Session HEAD now invokes get_token. Isolate that mask draw so
        # later requests use identical synthetic tokens in both runs.
        generator = secrets.choice.__self__
        state = generator.getstate()
        result = original(self, client, method, path, expected, data, **headers)
        if path == "session/" and method == "head":
            generator.setstate(state)
        return result

    transcript.send = send


def exercise_versions():
    from django.apps import apps
    from rest_framework.test import APIClient

    client = APIClient()
    current = apps.get_model("tea", "Head").objects.get(pk=1).current_id
    reads = {}
    for key in ("current", str(current)):
        url = f"/api/v2/wheels/{key}/"
        get = client.get(url)
        head = client.head(url)
        denied = client.get(url, HTTP_ACCEPT="text/html")
        reads[url] = {
            "status": get.status_code,
            "body": get.content.decode(),
            "media": get["Content-Type"],
            "head": [head.status_code, head.content.decode(), head["Content-Length"]],
            "allow": sorted(client.options(url)["Allow"].split(", ")),
            "failure": [denied.status_code, denied["Content-Type"], denied.json()],
        }
    return reads


def exercise_methods(routes):
    """Observe discovery, denial and privacy at every named route."""
    from django.contrib.auth.models import User
    from django.urls import get_resolver
    from rest_framework.test import APIClient

    client = APIClient()
    client.force_login(User.objects.get(username="owner"))
    metadata = {}
    for route, name, _ in routes(get_resolver()):
        if not route.startswith("api/v2/"):
            continue
        path = "/" + (
            route.replace("<int:pk>", "1")
            .replace("<str:token>", "absent")
            .replace("<slug:key>", "absent")
            .replace("<uuid:grant_id>", "00000000-0000-4000-8000-000000000001")
            .replace("<uuid:invitation_id>", "00000000-0000-4000-8000-000000000001")
        )
        discovery = client.options(path)
        denied = client.put(path, data={}, format="json")
        metadata[name] = [
            discovery.status_code,
            sorted(discovery["Allow"].split(", ")),
            discovery.get("Accept-Patch"),
            denied.status_code,
            denied["Content-Type"],
            denied.get("Location"),
            denied.json(),
            "no-store" in denied["Cache-Control"],
        ]
    return metadata
