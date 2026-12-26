from contextlib import contextmanager
from unittest.mock import patch
from uuid import uuid4

from django.contrib.auth.models import User
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from rest_framework.test import APIClient

from tea.features.sharing import services
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import TASTINGS_URL, payload

from .fixtures import issue as issue_grant


class SharingContractTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("test")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        created = self.client.post(TASTINGS_URL, payload(), format="json").json()
        self.tasting = f"{TASTINGS_URL}{created['id']}/"
        self.path = self.tasting + "share/"

    def test_delayed_issue_cannot_reopen_after_withdrawal(self):
        initial = self.client.get(self.path).json()
        issued = self.client.post(
            self.path, HTTP_X_SHARE_REVISION=initial["revision"]
        ).json()
        self.client.delete(self.path, HTTP_X_SHARE_REVISION=issued["revision"])
        self.assertEqual(self.client.post(self.path).status_code, 428)
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(
            self.client.post(
                self.path, HTTP_X_SHARE_REVISION=initial["revision"]
            ).status_code,
            409,
        )

    def test_strong_tags_and_replay_around_revocation_and_trash(self):
        def read():
            state = self.client.get(self.path)
            self.assertRegex(state["ETag"], r'^"[^"]+"$')
            head = self.client.head(self.path)
            self.assertEqual(head.content, b"")
            self.assertEqual(head["ETag"], state["ETag"])
            self.assertIn("no-store", head["Cache-Control"])
            other = self.client.get(self.path, HTTP_ACCEPT="application/json; indent=4")
            if other["ETag"] == state["ETag"]:
                self.assertEqual(other.content, state.content)
            return state

        def write(method, current, *args):
            response = method(
                self.path, *args, format="json", HTTP_IF_MATCH=current["ETag"]
            )
            self.assertEqual(response.status_code, 200)
            self.assertIn("no-store", response["Cache-Control"])
            state = read()
            self.assertEqual(response.content, state.content)
            self.assertEqual(response["ETag"], state["ETag"])
            return response

        initial = read()
        issued = write(self.client.post, initial)
        self.assertFalse(issued.json()["include_notes"])
        consent = write(self.client.patch, issued, {"include_notes": True})
        self.assertTrue(consent.json()["include_notes"])
        repeated = write(self.client.post, consent)
        self.assertEqual(repeated["ETag"], consent["ETag"])
        self.assertEqual(repeated.content, consent.content)
        removed = write(self.client.delete, consent)
        self.assertIsNone(removed.json()["path"])
        self.assertEqual(
            len({s["ETag"] for s in (initial, issued, consent, removed)}), 4
        )
        self.assertEqual(write(self.client.delete, removed)["ETag"], removed["ETag"])
        self.assertEqual(
            self.client.post(self.path, HTTP_IF_MATCH=initial["ETag"]).status_code,
            412,
        )
        self.assertFalse(ShareLink.objects.exists())
        replacement = write(self.client.post, removed)
        self.assertNotEqual(replacement.json()["path"], issued.json()["path"])
        self.assertEqual(
            self.client.delete(self.path, HTTP_IF_MATCH=issued["ETag"]).status_code,
            412,
        )
        self.assertEqual(self.client.post(self.tasting + "trash/").status_code, 204)
        self.assertEqual(self.client.post(self.tasting + "restore/").status_code, 204)
        self.assertEqual(
            self.client.post(self.path, HTTP_IF_MATCH=replacement["ETag"]).status_code,
            412,
        )
        self.assertFalse(ShareLink.objects.exists())

    def test_invalid_proofs_precede_consent_parsing(self):
        current = self.client.get(self.path)
        tag = current["ETag"]
        revision = current.json()["revision"]
        for headers, status in (
            ({}, 428),
            ({"HTTP_IF_MATCH": "*"}, 400),
            ({"HTTP_IF_MATCH": ""}, 400),
            ({"HTTP_IF_MATCH": "no quotes"}, 400),
            ({"HTTP_IF_MATCH": f"{tag}, malformed"}, 400),
            ({"HTTP_IF_MATCH": f"{tag}, *"}, 400),
            ({"HTTP_IF_MATCH": 'W/"weak", "stale"'}, 412),
            ({"HTTP_IF_MATCH": f"W/{tag}"}, 412),
            ({"HTTP_IF_MATCH": tag, "HTTP_X_SHARE_REVISION": revision}, 400),
            ({"HTTP_X_SHARE_REVISION": f"{revision},{revision}"}, 400),
        ):
            for operation in ("post", "patch", "delete"):
                with self.subTest(operation=operation, headers=headers):
                    response = getattr(self.client, operation)(
                        self.path, "{", content_type="application/json", **headers
                    )
                    self.assertEqual(response.status_code, status)
                    self.assertIn("no-store", response["Cache-Control"])
                    self.assertEqual(set(response.json()), {"detail"})
                    self.assertNotIn("ETag", response)
        self.assertEqual(current.content, self.client.get(self.path).content)
        self.assertFalse(ShareLink.objects.exists())
        issued = self.client.post(self.path, HTTP_IF_MATCH=f'W/"weak", "a,b",  {tag} ')
        self.assertEqual(issued.status_code, 200)
        stale = self.client.patch(
            self.path, "{", content_type="application/json", HTTP_IF_MATCH=tag
        )
        self.assertEqual(stale.status_code, 412)
        self.assertFalse(ShareLink.objects.get().include_notes)

    def test_revision_before_consent_and_no_op_deletion(self):
        original = self.client.get(self.path).json()
        self.assertIsNone(original["path"])
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(
            self.client.delete(
                self.path, HTTP_X_SHARE_REVISION=original["revision"]
            ).json(),
            original,
        )

        def malformed(revision=None):
            headers = {} if revision is None else {"HTTP_X_SHARE_REVISION": revision}
            return self.client.patch(
                self.path, "{", content_type="application/json", **headers
            )

        self.assertEqual(malformed(original["revision"]).status_code, 409)
        active = issue_grant(self.client, self.path).json()
        self.assertEqual(issue_grant(self.client, self.path).json(), active)
        self.assertNotEqual(active["revision"], original["revision"])
        for revision, expected in ((None, 428), (original["revision"], 409), ("", 400)):
            response = malformed(revision)
            self.assertEqual(response.status_code, expected)
            if expected == 409:
                self.assertEqual(response.json(), {"detail": "Refresh sharing state"})
            self.assertIn("no-store", response["Cache-Control"])
        revision = {"HTTP_X_SHARE_REVISION": active["revision"]}
        self.assertEqual(malformed(active["revision"]).status_code, 400)
        for data in (
            {},
            {"include_notes": 1},
            {"include_notes": "true"},
            {"include_notes": True, "extra": False},
        ):
            self.assertEqual(
                self.client.patch(
                    self.path, data, format="json", **revision
                ).status_code,
                400,
            )
        self.assertEqual(self.client.get(self.path).json(), active)
        same = self.client.patch(
            self.path, {"include_notes": False}, format="json", **revision
        ).json()
        self.assertNotEqual(same["revision"], active["revision"])
        self.assertFalse(same["include_notes"])
        self.assertEqual(self.client.delete(self.path, **revision).status_code, 409)
        removed = self.client.delete(
            self.path, HTTP_X_SHARE_REVISION=same["revision"]
        ).json()
        self.assertIsNone(removed["path"])
        self.assertEqual(self.client.delete(self.path, **revision).status_code, 409)
        self.assertEqual(self.client.delete(self.path).status_code, 428)
        self.assertEqual(self.client.get(self.path).json(), removed)

    def test_unavailable_means_the_same_at_each_stage(self):
        guest = APIClient()

        def issue():
            state = issue_grant(self.client, self.path).json()
            return f"/api/v1/public/tastings/{state['path'].split('/')[-1]}/", state[
                "revision"
            ]

        def unavailable(path):
            response = guest.get(path)
            self.assertEqual(response.status_code, 404)
            self.assertEqual(response.json(), {"detail": "Unavailable"})
            self.assertIn("no-store", response["Cache-Control"])

        unavailable("/api/v1/public/tastings/unknown/")
        first, revision = issue()
        self.client.delete(self.path, HTTP_X_SHARE_REVISION=revision)
        unavailable(first)
        second, _ = issue()
        unavailable(first)
        self.assertEqual(guest.get(second).status_code, 200)
        self.assertEqual(self.client.post(self.tasting + "trash/").status_code, 204)
        unavailable(second)
        self.assertEqual(self.client.post(self.tasting + "restore/").status_code, 204)
        unavailable(second)
        third, _ = issue()
        self.assertEqual(guest.get(third).status_code, 200)
        unavailable(second)
        self.client.post(self.tasting + "trash/")
        pk = int(self.tasting.rstrip("/").split("/")[-1])
        self.assertEqual(
            self.client.post(
                "/api/v1/trash/empty/", {"ids": [pk]}, format="json"
            ).status_code,
            204,
        )
        for path in (first, second, third):
            unavailable(path)

    @contextmanager
    def revision(self, *, rotate, writes):
        row = Tasting.objects.get()
        expected = uuid4() if rotate else row.share_revision
        with (
            patch.object(services, "uuid4", return_value=expected) as generate,
            CaptureQueriesContext(connection) as captured,
        ):
            yield
        self.assertEqual(generate.call_count, int(rotate))
        updates = [
            query["sql"]
            for query in captured
            if query["sql"].startswith('UPDATE "tea_tasting"')
        ]
        self.assertEqual(len(updates), writes)
        row.refresh_from_db()
        self.assertEqual(row.share_revision, expected)

    def test_revision_generation_and_persistence(self):
        with self.revision(rotate=True, writes=1):
            issued = issue_grant(self.client, self.path).json()
        with self.revision(rotate=True, writes=1):
            consent = self.client.patch(
                self.path,
                {"include_notes": True},
                format="json",
                HTTP_X_SHARE_REVISION=issued["revision"],
            ).json()
        self.assertTrue(consent["include_notes"])
        with self.revision(rotate=False, writes=0):
            self.assertEqual(issue_grant(self.client, self.path).json(), consent)
        with self.revision(rotate=True, writes=1):
            removed = self.client.delete(
                self.path, HTTP_X_SHARE_REVISION=consent["revision"]
            ).json()
        self.assertIsNone(removed["path"])
        with self.revision(rotate=False, writes=0):
            self.assertEqual(
                self.client.delete(
                    self.path, HTTP_X_SHARE_REVISION=removed["revision"]
                ).json(),
                removed,
            )
        self.assertEqual(self.client.get(self.path).json(), removed)

    def test_stale_consent_cannot_touch_a_replacement(self):
        old = issue_grant(self.client, self.path).json()
        self.client.delete(self.path, HTTP_X_SHARE_REVISION=old["revision"])
        current = issue_grant(self.client, self.path).json()
        self.assertNotEqual(current["path"], old["path"])
        for body in ({"include_notes": True}, {"include_notes": 123}):
            with self.revision(rotate=False, writes=0):
                stale = self.client.patch(
                    self.path,
                    body,
                    format="json",
                    HTTP_X_SHARE_REVISION=old["revision"],
                )
            self.assertEqual(stale.status_code, 409)
            self.assertEqual(self.client.get(self.path).json(), current)

    def test_trash_and_restore_write_once_each(self):
        for has_link in (False, True):
            with self.subTest(has_link=has_link):
                if has_link:
                    issue_grant(self.client, self.path)
                self.assertEqual(ShareLink.objects.exists(), has_link)
                with self.revision(rotate=True, writes=1):
                    self.assertEqual(
                        self.client.post(self.tasting + "trash/").status_code, 204
                    )
                with self.revision(rotate=False, writes=1):
                    self.assertEqual(
                        self.client.post(self.tasting + "restore/").status_code, 204
                    )
                self.assertFalse(ShareLink.objects.exists())
