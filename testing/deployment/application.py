"""Run via manage.py shell inside the disposable candidate. No external OAuth calls."""
import os
from collections import Counter
from copy import deepcopy
from unittest import TestCase
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from allauth.socialaccount.adapter import get_adapter
from allauth.socialaccount.providers.oauth2.client import OAuth2Client
from config.social import PRODUCTION_PROVIDERS, PROVIDERS
from django.conf import settings
from django.contrib.auth.models import User
from django.test import Client
from tea.features.wheels.models import Composition, Wheel
from tea.features.wheels.queries import export_review
from tea.features.wheels.services import import_review, publish
from tea.features.wheels.snapshots import named_nodes, source_id
from tea.features.wheels.validators import validate_review
from tea.models import CatalogNode, Head, ShareLink, Tasting, WheelVersion
from tea.tests.fixtures import accepted_member, payload, profile

origin = os.environ["PUBLIC_ORIGIN"]
host = urlparse(origin).hostname
assert host == "tea.example.test"
assert settings.ALLOWED_HOSTS == [host] and not settings.DEBUG
assert not settings.LOCAL_GITHUB_CALLBACK
assert settings.PROVIDERS == PRODUCTION_PROVIDERS
assert set(settings.SOCIALACCOUNT_PROVIDERS) == set(PRODUCTION_PROVIDERS)


def client():
    return Client(enforce_csrf_checks=True, HTTP_HOST=host, HTTP_X_FORWARDED_PROTO="https")


def write(browser, path, body, code=200, *, method="POST", **headers):
    send = {"POST": browser.post, "PATCH": browser.patch}[method]
    response = send(path, body, HTTP_ORIGIN=origin, content_type="application/json",
                    HTTP_X_CSRFTOKEN=browser.cookies["csrftoken"].value, **headers)
    assert response.status_code == code, response.status_code
    return response


def provider_policy():
    browser = client()
    session = browser.get("/api/v2/session/").json()
    discovery = browser.get(
        "/api/v2/session/", HTTP_ACCEPT="application/vnd.tea-taster+json"
    ).json()
    assert discovery["data"]["feature_flags"] == session["feature_flags"]
    assert {key: action["href"] for key, action in discovery["_actions"].items()} == {
        "sign-in-" + name: f"/accounts/{name}/login/" for name in PRODUCTION_PROVIDERS
    }
    for provider in PROVIDERS:
        enabled = provider in PRODUCTION_PROVIDERS
        assert session["feature_flags"]["auth_" + provider] is enabled
        if enabled:
            continue
        path = f"/accounts/{provider}/login/"
        with patch.object(OAuth2Client, "get_access_token") as exchange:
            request = {"next": "/", "csrfmiddlewaretoken": session["csrf"]}
            start = browser.post(path, request, HTTP_ORIGIN=origin)
            callback = browser.get(path + "callback/", {"code": "fixture", "state": "invalid"})
            for response in (start, callback):
                assert response.status_code == 404 and "Location" not in response
            exchange.assert_not_called()
        assert browser.get("/api/v2/session/").json()["user"] is None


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


# The legacy publications predate the two shared collections.
LEGACY = (("room", 1), ("room", 2), ("lotus", 2), ("minimal", 1))
TEA_WHEEL = {
    "minimal": 3,
    "lotus": 6,
    "shino": 14,
    "cloudy-mountains": 4,
    "citrus": 5,
    "ink-currents": 7,
    "ripple-pools": 8,
    "mountain-fan": 9,
}
ORIGINAL = ("Lemon", "Лимон", "Citron")
RENAMED = ("Rehearsal", "Лимон", "Citronová kůra")


def publication(version, lemon):
    names = [
        (node["en"], node["ua"], node["cs"])
        for node in named_nodes(version.display_root)
        if node["id"] == lemon
    ]
    assert len(names) <= 1
    collection = version.shared.composition_id if version.shared_id else None
    assert version.issued if collection else version.legacy_publication
    return (version.edition["key"], version.revision, collection, next(iter(names), None))


def check_publications(rows, *, edited):
    expected = [(key, rev, None, ORIGINAL) for key, rev in LEGACY]
    expected.extend((key, rev, "TeaWheel", ORIGINAL) for key, rev in TEA_WHEEL.items())
    expected.append(("room", 2, "TeaRoom", ORIGINAL))
    if edited:
        expected.extend([("room", 2, "TeaRoom", RENAMED), ("room", 2, "TeaRoom", None)])
    assert Counter(rows) == Counter(expected), "Unexpected publication history"


def check_edits(publications, lemon):
    # No other choice, order, translation or artwork may change with these edits.
    original, renamed, retired = publications
    expected = deepcopy(original.display_root)
    leaf = next(n for n in named_nodes(expected) if n["id"] == lemon)
    leaf.update(en=RENAMED[0], cs=RENAMED[2])
    assert renamed.display_root == expected
    parent = next(n for n in named_nodes(expected) if leaf in n.get("children", []))
    parent["children"].remove(leaf)
    assert retired.display_root == expected


def history(lemon, *, edited):
    versions = list(
        WheelVersion.objects.select_related("issuer", "shared").order_by("pk")
    )
    rows = [publication(v, lemon) for v in versions]
    check_publications(rows, edited=edited)
    standard = Composition.objects.get(pk="TeaWheel").current_id
    room = Composition.objects.get(pk="TeaRoom").current_id
    current = dict(Wheel.objects.values_list("key", "current_id"))
    head = Head.objects.get()
    assert head.default_wheel.key == "shino"
    assert head.current_id == current["room"]
    assert head.current.shared_id == room
    assert publication(head.current, lemon)[-1] == (None if edited else ORIGINAL)
    for version, (key, _, collection, _) in zip(versions, rows, strict=True):
        if collection == "TeaWheel":
            assert version.shared_id == standard and current[key] == version.pk
    if edited:
        check_edits([v for v in versions if v.shared_id and v.shared.composition_id == "TeaRoom"], lemon)
    else:
        # Corrupt copies only. Never change immutable database records.
        check = TestCase()
        check.assertRaises(AssertionError, check_publications, rows[1:], edited=False)
        replaced = [rows[1], *rows[1:]]
        check.assertRaises(AssertionError, check_publications, replaced, edited=False)
        changed = [(*rows[0][:3], (*ORIGINAL[:2], "Wrong")), *rows[1:]]
        check.assertRaises(AssertionError, check_publications, changed, edited=False)
    return {v.pk: (v.edition, v.shared_id, v.issuer_id) for v in versions}


def exercise_data():
    lemon = CatalogNode.objects.get(seed="lemon")
    initial = history(str(lemon.pk), edited=False)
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
    lemon.en = "Rehearsal"
    lemon.cs = "Citronová kůra"
    renamed = publish(lemon, Head.objects.get().current_id)
    assert any(n["id"] == str(lemon.pk) and n["cs"] == "Citronová kůra"
               for n in named_nodes(renamed.root))
    lemon.retired = True
    retired = publish(lemon, renamed.pk)
    assert all(n["id"] != str(lemon.pk) for n in named_nodes(retired.root))
    User.objects.create_superuser("operator")
    assert data["wheel"] == manifest["head"]
    return verify_data(initial, manifest["versions"])


def verify_data(initial=None, reviewed=None):
    assert User.objects.filter(username="owner").exists()
    lemon = CatalogNode.objects.get(seed="lemon")
    assert lemon.retired and (lemon.en, lemon.ua, lemon.cs) == RENAMED
    leaf = str(lemon.pk)
    versions = history(leaf, edited=True)
    stored = export_review(stored_only=True)
    validate_review(stored, stored)
    if initial is not None:
        assert {pk: versions[pk] for pk in initial} == initial
        assert stored["versions"][:len(reviewed)] == reviewed
    tasting = Tasting.objects.select_related("wheel__shared", "wheel__issuer").get()
    assert publication(tasting.wheel, leaf) == ("room", 2, "TeaRoom", ORIGINAL)
    assert tasting.wheel_id != Head.objects.get().current_id
    route = "/api/v2/public/tastings/" + ShareLink.objects.get().token + "/"
    result = client().get(route)
    assert result.status_code == 200 and "notes" not in result.json()
    public = result.json()
    assert public["wheel"] == {"revision": 2, "root": tasting.wheel.display_root}
    assert [(g["number"], g["picks"]) for g in public["groups"]] == [
        (1, [leaf]), (5, [leaf]),
    ]
    assert tasting.notes == "fixture-private-notes"
    return source_id([versions, stored["versions"], tasting.wheel_id, public["groups"]])


provider_policy()
if Tasting.objects.exists():
    fingerprint = verify_data()
else:
    for name in PRODUCTION_PROVIDERS:
        oauth(name)
    fingerprint = exercise_data()
print("Candidate application checks passed", fingerprint)
