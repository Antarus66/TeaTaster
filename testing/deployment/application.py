"""Run via manage.py shell inside the disposable candidate. No external OAuth calls."""
import os
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from django.conf import settings
from django.contrib.auth.models import User
from django.test import Client
from tea.features.wheels.queries import export_review
from tea.features.wheels.services import import_review, publish
from tea.features.wheels.snapshots import named_nodes
from tea.features.wheels.validators import validate_review
from tea.models import CatalogNode, Head, ShareLink, Tasting, WheelVersion
from tea.tests.fixtures import accepted_member, payload, profile

origin = os.environ["PUBLIC_ORIGIN"]
host = urlparse(origin).hostname
assert host == "tea.example.test"
assert settings.ALLOWED_HOSTS == [host] and not settings.DEBUG
assert not settings.LOCAL_GITHUB_CALLBACK


def client():
    return Client(enforce_csrf_checks=True, HTTP_HOST=host, HTTP_X_FORWARDED_PROTO="https")


def write(browser, path, body, code=200, *, method="POST", **headers):
    send = {"POST": browser.post, "PATCH": browser.patch}[method]
    response = send(path, body, HTTP_ORIGIN=origin, content_type="application/json",
                    HTTP_X_CSRFTOKEN=browser.cookies["csrftoken"].value, **headers)
    assert response.status_code == code, response.status_code
    return response


def oauth(provider):
    browser = client()
    start = f"/accounts/{provider}/login/"
    callback = start + "callback/"

    def authorize(destination="/collection"):
        csrf = browser.get("/api/v2/session/").json()["csrf"]
        result = browser.post(start, {"next": destination, "csrfmiddlewaretoken": csrf},
                              HTTP_ORIGIN=origin)
        query = parse_qs(urlparse(result.url).query)
        assert query["redirect_uri"] == [origin + callback]
        return query["state"][0]

    for params in [{"error": "access_denied", "state": authorize()},
                   {"state": "invalid", "code": "fixture"}]:
        assert browser.get(callback, params).url == "/?signin=retry"
        assert not browser.get("/api/v2/session/").json()["user"]

    def exchange(self, *args, **kwargs):
        assert self.callback_url == origin + callback
        return {"access_token": "fixture"}

    adapter = get_adapter().get_provider(None, provider).get_oauth2_adapter(None)
    users = set()
    for destination, expected in [("/collection", "/collection"), ("https://other.test/", "/")]:
        with patch.object(OAuth2Client, "get_access_token", exchange), \
                patch.object(type(adapter), "complete_login", profile):
            response = browser.get(callback, {"code": "fixture", "state": authorize(destination)})
        assert response.url == expected
        session = browser.get("/api/v2/session/").json()
        if session["user"] is None:
            terms_path = "/api/v2/account/terms/"
            current = browser.get(terms_path).json()
            assert current["state"] == "registration"
            terms = next(row for row in current["documents"] if row["locale"] == "en")
            decision = {key: terms[key] for key in ("kind", "locale", "version", "digest")}
            accepted = write(browser, terms_path, {**decision, "accepted": True}).json()
            assert accepted["state"] == "current" and accepted["receipt"]["digest"] == terms["digest"]
            session = browser.get("/api/v2/session/").json()
        users.add(session["user"]["id"])
        assert browser.cookies["sessionid"]["secure"] and browser.cookies["sessionid"]["httponly"]
        assert browser.cookies["csrftoken"]["secure"]
        logout = browser.delete("/api/v2/session/", HTTP_ORIGIN=origin,
                                HTTP_X_CSRFTOKEN=session["csrf"])
        assert logout.status_code == 204 and not logout.content
        assert browser.get("/api/v2/session/").json()["user"] is None
    assert len(users) == 1


def exercise_data():
    assert WheelVersion.objects.count() == 2
    # The rollback removed the added catalog field. The snapshots retain all labels.
    manifest = export_review()
    assert all(v["approved"] for v in manifest["versions"])
    import_review(manifest, dry_run=True)
    import_review(manifest)
    assert import_review(manifest) == (0, 0)
    browser = client()
    browser.force_login(accepted_member("owner"))
    token = browser.get("/api/v2/session/").json()["csrf"]
    path = "/api/v2/tastings/"
    data = payload()
    data["notes"] = "fixture-private-notes"
    for headers in [{"HTTP_ORIGIN": origin},
                    {"HTTP_ORIGIN": "https://untrusted.test", "HTTP_X_CSRFTOKEN": token}]:
        assert browser.post(path, data, content_type="application/json", **headers).status_code == 403
    assert not Tasting.objects.exists()
    pk = write(browser, path, data, 201).json()["id"]
    share = f"{path}{pk}/sharing/"
    etag = browser.get(share)["ETag"]
    legacy = str(Tasting.objects.get(pk=pk).share_revision)
    for proof in ({}, {"HTTP_IF_MATCH": etag}):
        write(browser, share, {"enabled": True}, 400, method="PATCH",
              HTTP_X_SHARE_REVISION=legacy, **proof)
        assert browser.get(share)["ETag"] == etag and not ShareLink.objects.exists()
    issued = write(browser, share, {"enabled": True}, method="PATCH", HTTP_IF_MATCH=etag)
    assert issued["ETag"] != etag and issued.json()["include_notes"] is False
    lemon = CatalogNode.objects.get(seed="lemon")
    lemon.en = "Rehearsal"
    lemon.cs = "Citronová kůra"
    renamed = publish(lemon, Head.objects.get().current_id)
    assert any(n["id"] == str(lemon.pk) and n["cs"] == "Citronová kůra"
               for n in named_nodes(renamed.root))
    lemon.retired = True
    retired = publish(lemon, renamed.pk)
    assert all(n["id"] != str(lemon.pk) for n in named_nodes(retired.root))
    User.objects.create_superuser("operator")
    verify_data()


def verify_data():
    assert User.objects.filter(username="owner").exists()
    assert WheelVersion.objects.count() == 4
    stored = export_review(stored_only=True)
    validate_review(stored, stored)
    assert Tasting.objects.get().wheel_id != Head.objects.get().current_id
    route = "/api/v2/public/tastings/" + ShareLink.objects.get().token + "/"
    result = client().get(route)
    assert result.status_code == 200 and "notes" not in result.json()
    assert "Citron" in str(result.json()["wheel"])
    assert "Citronová kůra" not in str(result.json()["wheel"])
    assert Tasting.objects.get().notes == "fixture-private-notes"


if Tasting.objects.exists():
    verify_data()
else:
    for name in settings.PROVIDERS:
        oauth(name)
    exercise_data()
print("Candidate application checks passed")
