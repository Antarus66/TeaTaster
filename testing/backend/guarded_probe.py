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
