"""Synthetic data for restore_privacy.py. Execute only inside its API containers."""
import json
import os
import sys
from datetime import timedelta
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

import django

if __name__ != "__main__" or not __debug__ or os.environ.get("PUBLIC_ORIGIN") != "https://tea.example.test":
    raise RuntimeError("The recovery fixture requires its isolated test host")

django.setup()

from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from config.social import PRODUCTION_PROVIDERS
from django.contrib.auth.models import User
from django.contrib.sessions.models import Session
from django.db import transaction
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.accounts.models import Identity
from tea.features.accounts.terms.models import TermsReceipt
from tea.features.retention.models import RecoveryPosition, RemovalEvent
from tea.features.retention.services.journal import FileJournal, configured_journal
from tea.features.sharing.models import ShareLink
from tea.features.sharing.services import revoke_locked_link
from tea.features.tastings.models import PurgedReceipt, Tasting
from tea.features.tastings.trash.services import set_tasting_state
from tea.tests.fixtures import accepted_member, payload, profile

origin = os.environ["PUBLIC_ORIGIN"]


def exchange(browser, purpose=None):
    provider = PRODUCTION_PROVIDERS[0]
    start = f"/accounts/{provider}/login/"
    csrf = browser.get("/api/v2/session/").json()["csrf"]
    fields = {"next": "/", "csrfmiddlewaretoken": csrf}
    if purpose:
        fields.update(next="/account", purpose=purpose)
    response = browser.post(start, fields, HTTP_ORIGIN=origin)
    state = parse_qs(urlparse(response.url).query)["state"][0]
    adapter = get_adapter().get_provider(None, provider).get_oauth2_adapter(None)
    with patch.object(OAuth2Client, "get_access_token", return_value={"access_token": "fixture"}), \
            patch.object(type(adapter), "complete_login", profile):
        result = browser.get(start + "callback/", {"state": state, "code": "fixture"})
    assert result.url == fields["next"]


def write(browser, path, body, expected, method="POST", **headers):
    response = browser.generic(method, path, json.dumps(body), content_type="application/json",
                               HTTP_ORIGIN=origin, HTTP_X_CSRFTOKEN=browser.cookies["csrftoken"].value,
                               **headers)
    assert response.status_code == expected, (method, expected, response.status_code)
    return response


def browser():
    return APIClient(enforce_csrf_checks=True, HTTP_HOST="tea.example.test", HTTP_X_FORWARDED_PROTO="https")


def seed():
    assert not User.objects.exists()
    member = accepted_member("retained")
    Identity.objects.get_or_create(user=member)
    keep = browser()
    keep.force_login(member)
    keep.get("/api/v2/session/")
    path = "/api/v2/tastings/"
    for _ in range(2):
        write(keep, path, payload(), 201)
    shared, expired = Tasting.objects.order_by("pk")
    ShareLink.objects.create(tasting=shared)
    with transaction.atomic():
        set_tasting_state(expired, trashed=True)
        Tasting.objects.filter(pk=expired.pk).update(deleted_at=now() - timedelta(days=31))

    draft = payload()
    draft["notes"] = "private-recovery-fixture"
    guest = browser()
    exchange(guest)
    terms = "/api/v2/account/terms/"
    offer = guest.get(terms).json()
    assert offer["state"] == "registration"
    doc = next(d for d in offer["documents"] if d["locale"] == "cs")
    decision = {key: doc[key] for key in ("kind", "locale", "version", "digest")}
    write(guest, terms, {**decision, "accepted": True}, 200)
    pk = write(guest, path, draft, 201).json()["id"]
    share = f"{path}{pk}/sharing/"
    etag = guest.get(share)["ETag"]
    write(guest, share, {"enabled": True}, 200, "PATCH", HTTP_IF_MATCH=etag)
    assert len(guest.get(path).json()["results"]) == 1
    exchange(guest, "export")
    response = guest.get("/api/v2/account/export/")
    assert response.status_code == 200 and "attachment" in response["Content-Disposition"]
    data = b"".join(response.streaming_content) if response.streaming else response.content
    export = json.loads(data)
    assert len(export["tastings"]) == 1
    assert export["tastings"][0]["notes"] == draft["notes"]
    assert all(link.token.encode() not in data for link in ShareLink.objects.all())


def withdraw():
    with transaction.atomic():
        row = Tasting.objects.select_for_update().get(owner__username="retained", deleted_at=None)
        revoke_locked_link(row)
        row.save(update_fields=["share_revision"])
    member = browser()
    exchange(member)
    exchange(member, "delete")
    path = "/api/v2/account/"
    response = member.get(path, HTTP_ACCEPT="application/vnd.tea-taster+json")
    action = response.json()["_actions"]["delete-account"]
    assert action["href"] == path and action["method"] == "DELETE"
    write(member, path, {"confirm": True, **action["values"]}, 204, "DELETE")
    assert member.get(path).status_code == 403
    assert Session.objects.count() == 1


def original():
    assert Tasting.objects.count() == 3 and ShareLink.objects.count() == 2
    assert Identity.objects.count() == TermsReceipt.objects.count() == 2
    assert Session.objects.count() >= 2
    assert not RemovalEvent.objects.exists() and not PurgedReceipt.objects.exists()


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
