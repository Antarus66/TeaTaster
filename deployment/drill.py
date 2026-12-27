"""Private replay worker. Executed only in the isolated API container."""

import hashlib
import json
import os
from pathlib import Path
import secrets
import sys
import tempfile
from uuid import UUID


def configure():
    # Ignore all inherited application settings, credentials and endpoints.
    os.environ.clear()
    os.environ.update(
        DJANGO_SETTINGS_MODULE="config.settings",
        DJANGO_SECRET_KEY=secrets.token_urlsafe(),
        POSTGRES_USER="drill",
        POSTGRES_DB="postgres",
        DB_HOST="/var/run/postgresql",
    )
    import django

    django.setup()
    from django.db import connection
    from config.health import database_is_ready

    with connection.cursor() as cursor:
        cursor.execute(
            """SELECT inet_server_addr() IS NULL AND current_database()='postgres'
               AND current_user='drill' AND current_setting('listen_addresses')=''
               AND NOT (rolsuper OR rolcreaterole OR rolcreatedb OR rolreplication
                        OR rolbypassrls) FROM pg_roles WHERE rolname=current_user"""
        )
        if cursor.fetchone() != (True,) or not database_is_ready():
            raise ValueError("Invalid isolated database")


def digest(querysets, revoked=()):
    # Hash rows inside isolation. No record or digest leaves this process.
    from django.core.serializers.json import DjangoJSONEncoder
    from tea.features.tastings.models import Tasting

    state = hashlib.sha256()
    for rows in querysets:
        state.update(rows.model._meta.label.encode())
        for row in rows.order_by("pk").values().iterator(chunk_size=100):
            if rows.model is Tasting and row["id"] in revoked:
                del row["share_revision"]
            state.update(
                json.dumps(row, cls=DjangoJSONEncoder, sort_keys=True).encode()
            )
            state.update(b"\n")
    return state.digest()


def snapshot(records):
    from django.contrib.auth.models import User
    from django.db.models import Q
    from tea.features.accounts.models import Identity
    from tea.features.accounts.terms.models import TermsReceipt
    from tea.features.collection.models import Tea
    from tea.features.retention.services import tasting_reference
    from tea.features.sharing.models import ShareLink
    from tea.features.tastings.models import (
        ObservationGroup,
        Pick,
        PurgedReceipt,
        Tasting,
    )
    from tea.features.wheels.models import WheelVersion

    if User.objects.filter(identity__isnull=True).exists():
        raise ValueError("Unmapped identity")
    removed = set(
        Identity.objects.filter(pk__in=records["account"]).values_list(
            "user_id", flat=True
        )
    )
    purged, revoked, receipts = set(), set(), set()
    for row in Tasting.objects.only(
        "pk", "owner_id", "draft_id", "fingerprint"
    ).iterator():
        reference = tasting_reference(row)
        if reference in records["tasting"] and row.owner_id not in removed:
            purged.add(row.pk)
            receipts.add((row.owner_id, row.draft_id, row.pk, row.fingerprint))
        if reference in records["grant"]:
            revoked.add(row.pk)
    deleted = Q(owner_id__in=removed) | Q(pk__in=purged)
    preserved = [
        User.objects.exclude(pk__in=removed),
        Identity.objects.exclude(user_id__in=removed),
        TermsReceipt.objects.exclude(user_id__in=removed),
        Tea.objects.exclude(owner_id__in=removed),
        Tasting.objects.exclude(deleted),
        ObservationGroup.objects.exclude(tasting__in=Tasting.objects.filter(deleted)),
        Pick.objects.exclude(group__tasting__in=Tasting.objects.filter(deleted)),
        ShareLink.objects.exclude(tasting__owner_id__in=removed).exclude(
            tasting_id__in=purged | revoked
        ),
        PurgedReceipt.objects.exclude(owner_id__in=removed).exclude(
            tasting_id__in=purged
        ),
        WheelVersion.objects.all(),
    ]
    expected = digest(preserved, revoked)

    def verify():
        if (
            User.objects.filter(pk__in=removed).exists()
            or Identity.objects.filter(pk__in=records["account"]).exists()
            or Tasting.objects.filter(deleted).exists()
            or ShareLink.objects.filter(tasting_id__in=revoked).exists()
            or set(
                PurgedReceipt.objects.filter(tasting_id__in=purged).values_list(
                    "owner_id", "draft_id", "tasting_id", "fingerprint"
                )
            )
            != receipts
            or digest(preserved, revoked) != expected
        ):
            raise ValueError("Removals incomplete or unrelated data changed")

    return verify


def replay(root, mark, expected_digest):
    from django.apps import apps
    from django.contrib.sessions.models import Session
    from django.core.management import call_command
    from tea.features.retention.models import RecoveryPosition, RemovalEvent
    from tea.features.retention.services.journal import key

    positions = list(
        RecoveryPosition.objects.values_list("pk", "committed", "delivered")
    )
    if positions:
        (state,) = positions
        pk, committed, delivered = state
        if pk != 1 or not 0 <= delivered <= committed <= mark:
            raise ValueError("Invalid recovery counter")
    else:
        committed = 0
    if RemovalEvent.objects.count() != committed:
        raise ValueError("Unaccounted removal history")
    records = {kind: set() for kind in ("account", "tasting", "grant")}
    checksum = hashlib.sha256()
    for position in range(1, mark + 1):
        line = sys.stdin.buffer.readline(1026)
        checksum.update(line)
        number, kind, reference, _ = json.loads(line)
        if number != position or not line.endswith(b"\n"):
            raise ValueError("Missing or out-of-order removal")
        # A grant revoked before the copy can have a newer replacement.
        if kind != "grant" or position > committed:
            records[kind].add(UUID(reference))
        (root / key(position)).write_bytes(line[:-1])
    if sys.stdin.buffer.read(1) or checksum.hexdigest() != expected_digest:
        raise ValueError("Incomplete journal stream")

    check = snapshot(records)
    previous = None
    for _ in range(2):
        call_command(
            "reconcile_removals", isolated=True, watermark=mark, journal=str(root)
        )
        position = RecoveryPosition.objects.get(pk=1)
        if (
            (position.committed, position.delivered) != (mark, mark)
            or RemovalEvent.objects.count() != mark
            or Session.objects.exists()
        ):
            raise ValueError("Reconciliation incomplete")
        check()
        current = digest(
            model.objects.all()
            for model in apps.get_models()
            if model._meta.managed and not model._meta.proxy
        )
        if previous is not None and current != previous:
            raise ValueError("Non-idempotent replay")
        previous = current


def check_runtime():
    """Verify grants, pending migrations and a sequence-backed insert in isolation."""
    from django.contrib.auth.models import User
    from django.db import connection, transaction
    from config.database import tables, verify_runtime_access
    from config.database_access import grant_runtime_access
    from config.health import database_is_ready

    with connection.cursor() as cursor:
        grant_runtime_access(cursor, tables())
    connection.close()
    connection.settings_dict["USER"] = "tea_runtime"
    with connection.cursor() as cursor:
        verify_runtime_access(cursor)
    if not database_is_ready():
        raise ValueError("Runtime is not ready")
    with transaction.atomic():
        probe = User.objects.create_user(username="probe-" + secrets.token_hex(18))
        if not probe.pk:
            raise ValueError("Sequence probe failed")
        transaction.set_rollback(True)
    if User.objects.filter(pk=probe.pk).exists():
        raise ValueError("Probe survived rollback")
    connection.close()


if __name__ == "__main__":
    try:
        configure()
        with tempfile.TemporaryDirectory() as directory:
            replay(Path(directory), int(sys.argv[1]), sys.argv[2])
        check_runtime()
    except Exception:
        sys.exit("Isolated replay failed")
    print("verified-twice")
