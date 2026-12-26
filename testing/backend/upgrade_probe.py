"""Read and write synthetic state in isolated upgrade tests."""

import json
import os
import uuid

import django
from django.apps import apps
from django.conf import settings
from django.contrib import admin
from django.db.migrations.state import ModelState
from django.db.migrations.writer import MigrationWriter
from django.urls import reverse


def post(client, path, status=201, data=None, method="post", **extra):
    result = getattr(client, method)("/api/v1/" + path, data, format="json", **extra)
    assert result.status_code == status, (method, status, result.status_code)
    return result.json() if status != 204 else None


def read(client, path, status=200):
    return post(client, path, status, method="get")


def populate():
    from django.contrib.auth.models import User
    from rest_framework.test import APIClient

    from tea.models import CatalogNode, Head, Tea, TeaType

    user = User.objects.create_user("test-owner")
    User.objects.create_user("test-member")
    User.objects.create_user("test-staff", is_staff=True)
    User.objects.create_superuser("test-admin")
    client = APIClient()
    client.force_login(user)
    identity = read(client, "session/")["user"]["id"]
    kind = TeaType.objects.first()
    tea = Tea.objects.create(name="Earliest", type=kind, owner=user)
    Tea.objects.bulk_create(
        [Tea(name="Tie", type=kind, owner=user) for _ in range(102)]
    )
    leaf = str(CatalogNode.objects.get(seed="lemon").pk)
    draft = {
        "wheel": Head.objects.get(pk=1).current_id,
        "started_at": "2026-01-02T03:04:05Z",
        "draft_id": str(uuid.uuid4()),
        "tea": tea.pk,
        "tracking": True,
        "notes": "synthetic",
        "groups": [{"number": 3, "picks": [leaf], "intensities": {leaf: 2}}],
    }
    receipt = post(client, "tastings/", data=draft)
    path = f"tastings/{receipt['id']}/"
    first = post(client, path + "share/", 200)
    plain = draft | {"tracking": False, "groups": [{"picks": [leaf]}], "wheel": 1}

    def create():
        data = plain | {"draft_id": str(uuid.uuid4())}
        pk = post(client, "tastings/", data=data)["id"]
        return f"tastings/{pk}/"

    second = create() + "share/"
    link = post(client, second, 200)
    post(
        client,
        second,
        200,
        {"include_notes": True},
        "patch",
        HTTP_X_SHARE_REVISION=link["revision"],
    )
    restored = create()
    revoked = post(client, restored + "share/", 200)
    post(client, restored + "trash/", 204)
    post(client, restored + "restore/", 204)
    post(client, create() + "trash/", 204)
    pending = plain | {"draft_id": str(uuid.uuid4())}
    removed = post(client, "tastings/", data=pending)
    post(client, f"tastings/{removed['id']}/trash/", 204)
    post(client, f"teas/{tea.pk}/", 200, {"archive": True}, "patch")
    cursor = read(client, "teas/")["next"]
    assert cursor
    return {
        "session": client.cookies["sessionid"].value,
        "cursor": cursor,
        "draft": draft,
        "receipt": receipt,
        "owner": user.pk,
        "identity": identity,
        "pending": pending,
        "removed": removed,
        "active": first["path"],
        "consent": link["path"],
        "revoked": revoked["path"],
        "restored": restored,
        "item": path,
    }


def check_old_clients(client, state):
    share = state["restored"] + "share/"
    private = read(client, share)
    for method in ("post", "patch", "delete"):
        body = {"include_notes": True} if method == "patch" else None
        denied = post(client, share, 428, body, method)
        assert denied == {"detail": "Supply the current version"}
    assert read(client, share) == private
    before = read(client, "trash/")
    pk = state["removed"]["id"]
    denied = post(client, "trash/empty/", 400, {"ids": [pk]})
    assert denied == {"entry_versions": ["Expected a version for each distinct ID."]}
    assert read(client, "trash/") == before


def check_purge(client, state):
    from tea.models import Tea

    before = Tea.objects.count()
    versions = state["versions"]
    pk = state["removed"]["id"]
    stale = {**versions, str(pk): str(uuid.uuid4())}
    batch = {"ids": [int(key) for key in versions], "entry_versions": stale}
    denied = post(client, "trash/empty/", 409, batch)
    assert denied == {"detail": "Trash entry changed. Review trash again."}
    entries = read(client, "trash/")["results"]
    assert {str(row["id"]): row["entry_version"] for row in entries} == versions
    confirmation = {"ids": [pk], "entry_versions": {str(pk): versions[str(pk)]}}
    post(client, "trash/empty/", 204, confirmation)
    replay = client.post("/api/v1/tastings/", state["pending"], format="json")
    assert replay.status_code == 200 and "Location" not in replay
    assert replay.json() == state["removed"]
    changed = post(client, "tastings/", 409, state["pending"] | {"groups": []})
    assert changed == {"detail": "Draft already saved with different content"}
    read(client, f"tastings/{pk}/", 404)
    assert Tea.objects.count() == before


def exercise(state, action):
    from rest_framework.test import APIClient

    client = APIClient()
    client.cookies["sessionid"] = state["session"]
    user = read(client, "session/")["user"]
    assert user["name"] == "test-owner"
    assert user["id"] == state["identity"]
    if action != "rollback":
        assert post(client, "tastings/", 200, state["draft"]) == state["receipt"]

    def public(key, status=200):
        token = state[key].split("/")[-1]
        return read(APIClient(), "public/tastings/" + token + "/", status)

    assert "notes" not in public("active")
    assert public("consent")["notes"] == "synthetic"
    public("revoked", 404)
    assert read(client, state["restored"] + "share/")["path"] is None
    if action == "review":
        check_old_clients(client, state)
    if action == "write":
        check_purge(client, state)
        post(client, state["item"], 200, {"rating": 5}, "patch")
        post(client, "teas/", 201, {"name": "Young", "type": 1})
    return {
        "user": user,
        "page": read(client, "teas/?cursor=" + state["cursor"]),
        "detail": read(client, state["item"]),
        "private": read(client, state["restored"]),
        "trash": read(client, "trash/"),
        "timeline": read(client, "tastings/"),
        "public": public("active"),
        "consent": public("consent"),
    }


def metadata():
    from django.db.migrations.recorder import MigrationRecorder

    from tea.models import ShareLink, share_token

    field = ShareLink._meta.get_field("token")
    assert field.default is share_token
    inventory = {"middleware": settings.MIDDLEWARE, "apps": settings.INSTALLED_APPS}
    inventory["order"] = [
        model._meta.label for model in apps.get_app_config("tea").get_models()
    ]
    inventory["models"] = {}
    for model in apps.get_app_config("tea").get_models():
        state = ModelState.from_model(model)
        fields = {}
        for name, value in state.fields.items():
            if model is ShareLink and name == "token":
                # Check callable identity at the historical path.
                value.default = "tea.models.share_token"
            fields[name] = MigrationWriter.serialize(value)[0]
        inventory["models"][model._meta.label] = {
            "fields": fields,
            "options": MigrationWriter.serialize(state.options)[0],
            "table": model._meta.db_table,
            "labels": [str(row) for row in model.objects.order_by("pk")],
        }
    inventory["admin_order"] = [
        model._meta.label
        for model in admin.site._registry
        if model._meta.app_label == "tea"
    ]
    inventory["admin"] = {
        model._meta.label: reverse("admin:" + model._meta.db_table + "_changelist")
        for model in admin.site._registry
        if model._meta.app_label == "tea"
    }
    inventory["rows"] = {
        model._meta.label: list(model.objects.order_by("pk").values())
        for model in [
            *apps.get_app_config("tea").get_models(),
            apps.get_model("auth", "User"),
            apps.get_model("auth", "Permission"),
            apps.get_model("contenttypes", "ContentType"),
            MigrationRecorder.Migration,
        ]
    }
    return inventory


def storage():
    """Check physical data even when the old ORM cannot discover it."""
    from django.db import connection

    with connection.cursor() as cursor:
        cursor.execute(
            "SELECT id, entry_version, lifecycle_version FROM tea_tasting ORDER BY id"
        )
        tastings = cursor.fetchall()
        versions = {str(pk): version for pk, version, _ in tastings}
        lifecycles = {str(pk): generation for pk, _, generation in tastings}
        cursor.execute("SELECT * FROM tea_purgedreceipt ORDER BY id")
        columns = [field.name for field in cursor.description]
        receipts = [dict(zip(columns, row, strict=True)) for row in cursor.fetchall()]
    return {"versions": versions, "lifecycles": lifecycles, "receipts": receipts}


def require_read_only():
    """Prove PostgreSQL blocks a write even with zero matching rows."""
    from django.db import DatabaseError, connection

    with connection.cursor() as cursor:
        cursor.execute("SHOW transaction_read_only")
        assert cursor.fetchone() == ("on",)
        try:
            cursor.execute("UPDATE tea_tasting SET id = id WHERE FALSE")
        except DatabaseError as error:
            if error.__cause__.sqlstate != "25006":
                raise
        else:
            raise AssertionError("Rollback database accepted a write")


def main(action, state):
    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
    django.setup()
    if settings.SECRET_KEY != "verification-only" or not settings.DEBUG:
        raise RuntimeError("Use only a disposable verification stack.")
    if action == "populate":
        result = populate()
    else:
        if action == "rollback":
            require_read_only()
        result = {"http": exercise(state, action), "inventory": metadata()}
        if action != "baseline":
            result["storage"] = storage()
    print(json.dumps(result, default=str))
