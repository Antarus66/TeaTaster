"""Read and write synthetic state in isolated upgrade tests."""

import json
import os
import uuid
from urllib.parse import urlencode

import django
from django.apps import apps
from django.conf import settings
from django.contrib import admin
from django.db.migrations.state import ModelState
from django.db.migrations.writer import MigrationWriter
from django.urls import reverse


def visitor(*, historical):
    from rest_framework.test import APIClient

    client = APIClient()
    client.prefix = "/api/v1/" if historical else "/api/v2/"
    return client


def post(client, path, status=201, data=None, method="post", **extra):
    result = getattr(client, method)(client.prefix + path, data, format="json", **extra)
    assert result.status_code == status, (method, status, result.status_code)
    return result.json() if status != 204 else None


def read(client, path, status=200):
    return post(client, path, status, method="get")


def populate():
    from django.contrib.auth.models import User

    from tea.models import CatalogNode, Head, Tea, TeaType

    user = User.objects.create_user("test-owner")
    User.objects.create_user("test-member")
    User.objects.create_user("test-staff", is_staff=True)
    User.objects.create_superuser("test-admin")
    client = visitor(historical=True)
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
    share = state["restored"] + "sharing/"
    private = read(client, share)
    legacy = visitor(historical=True)
    legacy.cookies["sessionid"] = state["session"]
    for method in ("post", "patch", "delete"):
        body = {"include_notes": True} if method == "patch" else None
        denied = post(legacy, state["restored"] + "share/", 404, body, method)
        assert denied == {"detail": "Not found."}
    body = {"enabled": True}
    assert post(client, share, 428, body, "patch")["status"] == 428
    denied = post(
        client, share, 400, body, "patch", HTTP_X_SHARE_REVISION=str(uuid.uuid4())
    )
    assert denied["status"] == 400
    assert read(client, share) == private
    before = read(client, "trash/")
    ids = {"ids": [state["removed"]["id"]]}
    assert post(legacy, "trash/empty/", 404, ids) == {"detail": "Not found."}
    denied = post(client, "trash/purges/", 400, ids)
    assert denied["errors"][0]["pointer"] == "/entry_versions"
    assert read(client, "trash/") == before


def check_purge(client, state):
    from tea.models import Tea

    before = Tea.objects.count()
    versions = state["versions"]
    pk = state["removed"]["id"]
    stale = {**versions, str(pk): str(uuid.uuid4())}
    batch = {"ids": [int(key) for key in versions], "entry_versions": stale}
    denied = post(client, "trash/purges/", 409, batch)
    assert denied["type"] == "urn:tea-taster:problem:conflict"
    entries = read(client, "trash/")["results"]
    assert {str(row["id"]): row["entry_version"] for row in entries} == versions
    confirmation = {"ids": [pk], "entry_versions": {str(pk): versions[str(pk)]}}
    post(client, "trash/purges/", 204, confirmation)
    replay = client.post("/api/v2/tastings/", state["pending"], format="json")
    assert replay.status_code == 200 and "Location" not in replay
    assert replay.json() == state["removed"]
    changed = post(client, "tastings/", 409, state["pending"] | {"groups": []})
    assert changed["type"] == "urn:tea-taster:problem:draft-conflict"
    read(client, f"tastings/{pk}/", 404)
    assert Tea.objects.count() == before


def review_terms(client, state):
    from tea.features.accounts.terms.models import TermsReceipt

    assert not TermsReceipt.objects.exists()
    post(client, "tastings/", 403, state["draft"])
    current = read(client, "account/terms/")
    assert current["state"] == "required"
    terms = next(doc for doc in current["documents"] if doc["locale"] == "en")
    evidence = {k: terms[k] for k in ("kind", "locale", "version", "digest")}
    body = {**evidence, "accepted": True}
    accepted = post(client, "account/terms/", 200, body)
    assert accepted["state"] == "current"
    assert accepted["receipt"]["digest"] == terms["digest"]
    assert post(client, "account/terms/", 200, body) == accepted
    assert TermsReceipt.objects.count() == 1


def exercise(state, action):
    historical = action in {"baseline", "rollback"}
    client = visitor(historical=historical)
    client.cookies["sessionid"] = state["session"]
    user = read(client, "session/")["user"]
    assert user["name"] == "test-owner"
    assert user["id"] == state["identity"]
    if action == "review":
        review_terms(client, state)
    if action != "rollback":
        assert post(client, "tastings/", 200, state["draft"]) == state["receipt"]

    def public(key, status=200):
        token = state[key].split("/")[-1]
        return read(
            visitor(historical=historical), "public/tastings/" + token + "/", status
        )

    assert "notes" not in public("active")
    assert public("consent")["notes"] == "synthetic"
    public("revoked", 404)
    grant = "share/" if historical else "sharing/"
    assert read(client, state["restored"] + grant)["path"] is None
    if action == "review":
        check_old_clients(client, state)
    if action == "write":
        check_purge(client, state)
        tag = client.get(client.prefix + state["item"])["ETag"]
        post(client, state["item"], 200, {"rating": 5}, "patch", HTTP_IF_MATCH=tag)
        post(client, "teas/", 201, {"name": "Young", "type": 1})
    cursor = state["cursor"]
    if not historical:
        invalid = read(client, "teas/?" + urlencode({"cursor": cursor}), status=400)
        assert invalid["status"] == 400
        cursor = read(client, "teas/")["next"]
        assert cursor and cursor != state["cursor"]
    return {
        "user": user,
        "page": read(client, "teas/?" + urlencode({"cursor": cursor})),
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
        model._meta.label: reverse(f"admin:tea_{model._meta.model_name}_changelist")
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


def records(cursor, table):
    """Read the physical columns, independent of the installed ORM."""
    cursor.execute(f"SELECT * FROM tea_{table} ORDER BY 1")
    columns = [field.name for field in cursor.description]
    rows = [dict(zip(columns, row, strict=True)) for row in cursor.fetchall()]
    for row in rows:
        for field in ("root", "overrides", "labels", "payload", "editor_defaults"):
            if isinstance(row.get(field), str):
                row[field] = json.loads(row[field])
    return rows


def original_sources():
    """Capture writable vocabulary before contraction."""
    from django.db import connection, transaction

    with transaction.atomic(), connection.cursor() as cursor:
        cursor.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
        return {
            table: records(cursor, table)
            for table in (
                "catalognode",
                "family",
                "sensorydescriptor",
                "familyaroma",
                "placement",
                "wheelfamily",
            )
        }


def separate_staging(catalog):
    """Legacy wheel adapters and real placements share one table."""
    rows = catalog["placement"]
    catalog["placement"] = [row for row in rows if row["legacy_wheel_id"] is None]
    catalog["wheelfamily"] = []
    for row in rows:
        if row["legacy_wheel_id"] is not None:
            assert row["composition_id"] is None and row["parent_id"] is None
            staged = row.copy()
            del staged["composition_id"]
            staged["wheel_id"] = staged.pop("legacy_wheel_id")
            staged["parent_id"] = staged.pop("legacy_parent_id")
            catalog["wheelfamily"].append(staged)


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
        cursor.execute("SELECT * FROM tea_termsreceipt ORDER BY id")
        columns = [field.name for field in cursor.description]
        terms = [dict(zip(columns, row, strict=True)) for row in cursor.fetchall()]
        cursor.execute("SELECT * FROM tea_recoveryposition")
        columns = [field.name for field in cursor.description]
        counter = [dict(zip(columns, row, strict=True)) for row in cursor.fetchall()]
        cursor.execute("SELECT * FROM tea_removalevent ORDER BY position")
        columns = [field.name for field in cursor.description]
        outbox = [dict(zip(columns, row, strict=True)) for row in cursor.fetchall()]
        catalog = {}
        for table in (
            "wheelname",
            "wheeloperation",
            "composition",
            "compositionversion",
            "placement",
            "wheel",
            "family",
            "sensorydescriptor",
            "catalognode",
            "familymembership",
            "membershiparchive",
            "descriptordecision",
        ):
            catalog[table] = records(cursor, table)
        separate_staging(catalog)
        cursor.execute("SELECT default_wheel_id FROM tea_head WHERE id = 1")
        catalog["default"] = cursor.fetchone()[0]
        cursor.execute("SELECT id FROM tea_catalognode WHERE standalone ORDER BY id")
        catalog["new"] = [row[0] for row in cursor.fetchall()]
    return {
        "catalog": catalog,
        "versions": versions,
        "lifecycles": lifecycles,
        "receipts": receipts,
        "counter": counter,
        "outbox": outbox,
        "terms": terms,
    }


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


def review_minimalist_upgrade():
    """Exercise the v1 publication before and after the successor."""
    from django.core.management import call_command

    from tea.features.wheels.models import CatalogNode, Head, Wheel, WheelVersion
    from tea.features.wheels.seeding import initialize_catalog, print_edition, seed
    from tea.features.wheels.services import choose_default, set_availability
    from tea.tests.fixtures import accepted_member, payload

    seed()
    print_edition()
    initialize_catalog()
    owner = visitor(historical=False)
    owner.force_login(accepted_member("flowing"))
    guest = visitor(historical=False)
    original = read(guest, "wheels/current/")
    assert original["edition"]["artwork_version"] == 1
    lychee = str(CatalogNode.objects.get(seed="sample-3-17").pk)
    draft = payload() | {
        "wheel": original["id"],
        "groups": [{"number": 2, "picks": [lychee], "intensities": {lychee: 3}}],
    }
    receipt = post(owner, "tastings/", data=draft)
    path = f"tastings/{receipt['id']}/"
    grant = path + "sharing/"
    published = post(
        owner,
        grant,
        200,
        {"enabled": True},
        "patch",
        HTTP_IF_MATCH=owner.get(owner.prefix + grant)["ETag"],
    )
    token = published["path"].split("/")[-1]
    public = f"public/tastings/{token}/"
    saved = read(owner, path)
    timeline = read(owner, "tastings/")
    shared = read(guest, public)
    assert shared["wheel"] == {"revision": 1, "root": original["root"]}
    pending = draft | {"draft_id": str(uuid.uuid4())}

    call_command("seed_wheel")
    call_command("seed_wheel")
    current = read(guest, "wheels/current/")
    assert current["revision"] == 14 and current["edition"]["style"] == "shino"
    assert WheelVersion.objects.count() == 17
    citrus = Wheel.objects.get(key="citrus")
    assert Head.objects.get().hidden_choices == []
    assert Head.objects.get().picker_order == {}
    assert [row["key"] for row in current["alternatives"]] == [
        "shino",
        "minimal",
        "room",
        "lotus",
        "cloudy-mountains",
        "citrus",
        "ink-currents",
        "ripple-pools",
        "mountain-fan",
    ]
    offered = read(guest, f"wheels/{citrus.current_id}/")
    assert offered["revision"] == 5 and offered["edition"]["style"] == "citrus"
    assert read(owner, path) == saved
    assert read(owner, "tastings/") == timeline
    assert read(owner, grant) == published
    assert read(guest, public) == shared
    assert post(owner, "tastings/", 200, draft) == receipt
    post(owner, "tastings/", 400, pending | {"wheel": current["id"]})
    resumed = post(owner, "tastings/", data=pending)
    assert post(owner, "tastings/", 200, pending) == resumed
    assert read(owner, f"tastings/{resumed['id']}/")["wheel"] == saved["wheel"]
    successor = post(owner, "tastings/", data=payload() | {"wheel": current["id"]})
    new_path = f"tastings/{successor['id']}/"
    new_result = read(owner, new_path)
    assert new_result["wheel"]["root"] == current["root"]

    mountains = Wheel.objects.get(key="cloudy-mountains")
    choose_default(mountains.pk)
    paper = read(guest, "wheels/current/")
    assert paper["revision"] == 4 and paper["id"] != current["id"]
    cup = read(guest, f"wheels/{Wheel.objects.get(key='minimal').current_id}/")
    assert cup["revision"] == 3 and cup["edition"]["artwork_version"] == 2
    assert paper["root"] == cup["root"]
    assert read(owner, new_path) == new_result
    assert read(guest, public) == shared
    next_draft = payload() | {"wheel": paper["id"]}
    choose_default(Wheel.objects.get(key="shino").pk)
    set_availability(mountains.pk, False)
    assert read(guest, f"wheels/{mountains.current_id}/")["root"] == paper["root"]
    finished = post(owner, "tastings/", data=next_draft)
    assert post(owner, "tastings/", 200, next_draft) == finished
    paper_path = f"tastings/{finished['id']}/"
    assert read(owner, paper_path)["wheel"]["revision"] == 4
    from django.core.management import CommandError

    try:
        call_command("seed_wheel", "--restore-minimalist-v1")
    except CommandError as error:
        assert "archived Minimalist" in str(error)
    else:
        raise AssertionError("Restored an archived composition")
    call_command("seed_wheel")
    restored = read(guest, "wheels/current/")
    assert restored == current | {
        "alternatives": [
            row for row in current["alternatives"] if row["key"] != "cloudy-mountains"
        ]
    }
    assert read(owner, new_path) == new_result
    assert read(guest, public) == shared
    assert read(guest, f"wheels/{citrus.current_id}/") == offered
    assert read(guest, public) == shared
    assert WheelVersion.objects.count() == 17
    return True


def main(action, state):
    os.environ["DJANGO_SETTINGS_MODULE"] = "config.settings"
    django.setup()
    if settings.SECRET_KEY != "verification-only" or not settings.DEBUG:
        raise RuntimeError("Use only a disposable verification stack.")
    if action == "flowing":
        result = review_minimalist_upgrade()
    elif action == "sources":
        result = original_sources()
    elif action == "populate":
        result = populate()
    else:
        if action == "rollback":
            require_read_only()
        result = {"http": exercise(state, action), "inventory": metadata()}
        if action != "baseline":
            result["storage"] = storage()
    print(json.dumps(result, default=str))
