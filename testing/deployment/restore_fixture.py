"""Synthetic data for restore_privacy.py. Execute only inside its API containers."""
import json
import os
import sys
from datetime import timedelta

import django

if __name__ != "__main__" or not __debug__ or os.environ.get("PUBLIC_ORIGIN") != "https://tea.example.test":
    raise RuntimeError("The recovery fixture requires its isolated test host")

django.setup()

from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.db import transaction
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.accounts.models import Identity
from tea.features.accounts.terms.models import TermsReceipt
from tea.features.collection.models import Tea
from tea.features.retention.models import RecoveryPosition, RemovalEvent
from tea.features.retention.services import record_account_erasure
from tea.features.retention.services.journal import FileJournal, configured_journal
from tea.features.sharing.models import ShareLink
from tea.features.sharing.services import revoke_locked_link
from tea.features.tastings.models import PurgedReceipt, Tasting
from tea.features.tastings.trash.services import set_tasting_state
from tea.tests.fixtures import accepted_member, payload


def seed():
    assert not User.objects.exists()
    for name in ("retained", "erased"):
        member = accepted_member(name)
        Identity.objects.get_or_create(user=member)
        client = APIClient(HTTP_HOST="tea.example.test", HTTP_X_FORWARDED_PROTO="https")
        client.force_login(member)
        for _ in range(2 if name == "retained" else 1):
            response = client.post("/api/v2/tastings/", payload(), format="json")
            assert response.status_code == 201, response.status_code
    shared, expired, erased = Tasting.objects.order_by("pk")
    ShareLink.objects.create(tasting=shared)
    ShareLink.objects.create(tasting=erased)
    with transaction.atomic():
        set_tasting_state(expired, trashed=True)
        Tasting.objects.filter(pk=expired.pk).update(deleted_at=now() - timedelta(days=31))


def original():
    assert Tasting.objects.count() == 3 and ShareLink.objects.count() == 2
    assert Identity.objects.count() == TermsReceipt.objects.count() == 2
    assert Session.objects.count() == 2
    assert not RemovalEvent.objects.exists() and not PurgedReceipt.objects.exists()


def withdraw():
    with transaction.atomic():
        row = Tasting.objects.select_for_update().get(owner__username="retained", deleted_at=None)
        revoke_locked_link(row)
        row.save(update_fields=["share_revision"])
    with transaction.atomic():
        member = User.objects.select_for_update().get(username="erased")
        record_account_erasure(member.identity.pk)
        Tasting.objects.filter(owner=member).delete()
        Tea.objects.filter(owner=member).delete()
        member.delete()


def surviving_data():
    assert User.objects.get().username == "retained"
    assert Identity.objects.count() == TermsReceipt.objects.count() == 1
    assert not ShareLink.objects.exists()
    assert Tasting.objects.get().owner.username == "retained"
    assert PurgedReceipt.objects.get().owner.username == "retained"
    position = RecoveryPosition.objects.get()
    assert position.committed == position.delivered == RemovalEvent.objects.count() == 3


def delivered():
    surviving_data()
    assert Session.objects.exists()
    records = [journal.read(i).decode() for i in range(1, 4)]
    assert [json.loads(row)[1] for row in records] == ["grant", "account", "tasting"]
    print(json.dumps(records))


def copy():
    for position, row in enumerate(json.load(sys.stdin), 1):
        journal.put(position, row.encode())
        assert journal.read(position) == row.encode()


def recovered():
    surviving_data()
    assert not Session.objects.exists()


journal = configured_journal()
assert isinstance(journal, FileJournal)
{fn.__name__: fn for fn in (seed, original, withdraw, delivered, copy, recovered)}[sys.argv[1]]()
