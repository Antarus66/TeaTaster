"""Verify the lifecycle, bounded trash pages and confirmed purges."""

from unittest.mock import patch
from urllib.parse import urlencode
from uuid import uuid4

from django.contrib.auth.models import User
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.urls import reverse
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea, TeaType
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import PurgedReceipt, Tasting
from tea.features.wheels.seeding import seed
from tea.tests.fixtures import TASTINGS_URL, payload

TRASH = "/api/v2/trash/"
PURGES = TRASH + "purges/"


class PrivateResourceTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def assert_problem(self, response, status):
        self.assertEqual(response.status_code, status)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.assertEqual(response.json()["status"], status)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertNotIn("ETag", response)


class TastingStateTests(PrivateResourceTests):
    def setUp(self):
        super().setUp()
        saved = self.client.post(TASTINGS_URL, payload(), format="json").json()
        self.row = Tasting.objects.get(pk=saved["id"])
        self.detail = f"/api/v2/tastings/{self.row.pk}/"
        self.path = self.detail + "state/"
        self.legacy = f"{TASTINGS_URL}{self.row.pk}/"
        self.tag = self.client.get(self.path)["ETag"]

    def move(self, state, tag):
        return self.client.patch(
            self.path, {"state": state}, format="json", HTTP_IF_MATCH=tag
        )

    def test_move_repeat_restore_keeps_the_original_share_revoked(self):
        self.assertEqual(reverse("v2-state", args=[self.row.pk]), self.path)
        self.assertRegex(self.tag, '^"[a-f0-9]{64}"$')
        detail = self.client.get(self.detail)["ETag"]
        grant = ShareLink.objects.create(tasting=self.row, include_notes=True)
        public = f"/api/v1/public/tastings/{grant.token}/"
        self.assertEqual(self.client.get(public).status_code, 200)
        self.assertEqual(self.move("active", self.tag)["ETag"], self.tag)
        self.assertTrue(ShareLink.objects.exists())
        with CaptureQueriesContext(connection) as captured:
            response = self.move("trashed", self.tag)
        locks = [q["sql"] for q in captured if "FOR UPDATE" in q["sql"]]
        self.assertEqual(len(locks), 1)
        self.assertIn('FROM "tea_tasting"', locks[0])
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"state": "trashed"})
        trashed = response["ETag"]
        self.assertNotEqual(trashed, self.tag)
        self.assertEqual(trashed, self.client.get(self.path)["ETag"])
        self.row.refresh_from_db()
        self.assertIsNotNone(self.row.entry_version)
        self.assertFalse(ShareLink.objects.exists())
        self.assertEqual(self.move("trashed", trashed)["ETag"], trashed)
        self.assertEqual(Tasting.objects.get().entry_version, self.row.entry_version)
        self.assertEqual(Tasting.objects.get().deleted_at, self.row.deleted_at)
        for path in (public, self.legacy + "share/", self.detail):
            self.assertEqual(self.client.get(path).status_code, 404)
        restored = self.move("active", trashed)
        self.assertEqual(restored.json(), {"state": "active"})
        self.assertNotIn(restored["ETag"], (self.tag, trashed))
        self.assertNotEqual(self.client.get(self.detail)["ETag"], detail)
        self.assert_problem(self.move("trashed", self.tag), 412)
        self.assertEqual(self.client.get(public).status_code, 404)
        self.assertFalse(ShareLink.objects.exists())
        self.assertIsNone(Tasting.objects.get().entry_version)

    def test_v1_transitions_invalidate_previous_proof_but_keep_void_responses(self):
        for action in ("trash/", "restore/"):
            result = self.client.post(self.legacy + action)
            self.assertEqual((result.status_code, result.content), (204, b""))
        self.assertEqual(self.client.get(self.path).json(), {"state": "active"})
        self.assert_problem(self.move("trashed", self.tag), 412)
        self.assertIsNone(Tasting.objects.get().deleted_at)

    def test_access_precedes_proof_and_body_parsing(self):
        def malformed(**headers):
            return self.client.patch(
                self.path, "{", content_type="application/json", **headers
            )

        self.assert_problem(malformed(), 428)
        self.assert_problem(malformed(HTTP_IF_MATCH="*"), 400)
        self.assert_problem(malformed(HTTP_IF_MATCH="W/" + self.tag), 412)
        self.assert_problem(malformed(HTTP_IF_MATCH=self.tag), 400)
        self.assert_problem(malformed(HTTP_X_SHARE_REVISION="legacy"), 400)
        self.assert_problem(
            self.move("trashed", self.client.get(self.detail)["ETag"]), 412
        )
        self.client.force_authenticate(User.objects.create_user("another"))
        for result in (
            malformed(),
            malformed(HTTP_IF_MATCH=self.tag),
            self.client.get(self.path),
        ):
            self.assert_problem(result, 404)
        self.client.force_authenticate(None)
        self.assert_problem(malformed(), 403)
        self.assert_problem(self.client.get(self.path), 403)
        self.assertIsNone(Tasting.objects.get().deleted_at)

    def test_traversal_and_write_errors_leave_the_state_unchanged(self):
        options = self.client.options(self.path)
        self.assertEqual(options["Accept-Patch"], "application/json")
        self.assertEqual(
            set(options["Allow"].split(", ")), {"GET", "PATCH", "HEAD", "OPTIONS"}
        )
        head = self.client.head(self.path)
        self.assertEqual((head["ETag"], head.content), (self.tag, b""))
        for invalid in (
            {},
            {"state": "unknown"},
            {"state": False},
            {"state": "trashed", "notes": "private"},
        ):
            result = self.client.patch(
                self.path, invalid, format="json", HTTP_IF_MATCH=self.tag
            )
            self.assert_problem(result, 400)
        wrong_media = self.client.patch(
            self.path, "{}", content_type="text/plain", HTTP_IF_MATCH=self.tag
        )
        self.assert_problem(wrong_media, 415)
        for method in (self.client.get, self.client.patch):
            self.assert_problem(method(self.path, HTTP_ACCEPT="text/html"), 406)
        csrf = APIClient(enforce_csrf_checks=True)
        csrf.force_login(self.owner)
        self.assert_problem(
            csrf.patch(
                self.path, {"state": "trashed"}, format="json", HTTP_IF_MATCH=self.tag
            ),
            403,
        )
        self.assertEqual(self.client.get(self.path)["ETag"], self.tag)

    def test_write_failure_rolls_back_revocation_and_version(self):
        grant = ShareLink.objects.create(tasting=self.row, include_notes=True)
        with patch.object(Tasting, "save", side_effect=RuntimeError("failed move")):
            self.assert_problem(self.move("trashed", self.tag), 500)
        self.assertEqual(self.client.get(self.path)["ETag"], self.tag)
        self.assertEqual(ShareLink.objects.get(include_notes=True).token, grant.token)
        self.assertIsNone(Tasting.objects.get().entry_version)


class TrashResourceTests(PrivateResourceTests):
    def setUp(self):
        super().setUp()
        self.tea = Tea.objects.create(
            owner=self.owner, name="Tea", type=TeaType.objects.first()
        )
        self.wheel = seed()
        self.stamp = now()

    def create_rows(self, count, *, tea=None):
        tea = tea or self.tea
        return Tasting.objects.bulk_create(
            [
                Tasting(
                    owner=tea.owner,
                    tea=tea,
                    wheel=self.wheel,
                    draft_id=uuid4(),
                    started_at=self.stamp,
                    deleted_at=self.stamp,
                    entry_version=uuid4(),
                    tracking=False,
                )
                for _ in range(count)
            ]
        )

    def purge(self, rows):
        body = {
            "ids": [row.pk for row in rows],
            "entry_versions": {str(row.pk): str(row.entry_version) for row in rows},
        }
        return self.client.post(PURGES, body, format="json")

    def test_traverse_and_confirm_201_entries_in_bounded_batches(self):
        self.assertEqual(reverse("v2-trash"), TRASH)
        self.assertEqual(reverse("v2-purges"), PURGES)
        rows = self.create_rows(201)
        target = TRASH
        seen = []
        for index, count in enumerate([100, 100, 1]):
            with self.assertNumQueries(1 if index == 0 else 2):
                response = self.client.get(target)
            self.assertEqual(response.status_code, 200)
            data = response.json()
            self.assertEqual(len(data["results"]), count)
            seen.extend((item["id"], item["entry_version"]) for item in data["results"])
            if count == 100:
                target = TRASH + "?" + urlencode({"cursor": data["next"]})
                self.assertEqual(response["Link"], f'<{target}>; rel="next"')
            else:
                self.assertIsNone(data["next"])
                self.assertNotIn("Link", response)
        self.assertEqual(
            seen, [(row.pk, str(row.entry_version)) for row in reversed(rows)]
        )
        untouched = self.create_rows(1)[0]
        for start in range(0, len(seen), 100):
            selected = seen[start : start + 100]
            body = {
                "ids": [pk for pk, _ in selected],
                "entry_versions": {str(pk): version for pk, version in selected},
            }
            response = self.client.post(PURGES, body, format="json")
            self.assertEqual((response.status_code, response.content), (204, b""))
        self.assertEqual(PurgedReceipt.objects.count(), 201)
        self.assertEqual(Tasting.objects.get().pk, untouched.pk)

    def test_cursor_excludes_other_routes_owners_and_missing_boundary(self):
        rows = self.create_rows(101)
        cursor = self.client.get(TRASH).json()["next"]
        old = self.client.get("/api/v1/trash/").json()["next"]
        for value in ("invalid", [cursor, cursor], old):
            self.assert_problem(self.client.get(TRASH, {"cursor": value}), 400)
        self.assert_problem(
            self.client.get(TRASH, {"cursor": cursor, "filter": "changed"}), 400
        )
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.get(TRASH).json()["results"], [])
        self.assert_problem(self.client.get(TRASH, {"cursor": cursor}), 400)
        self.client.force_authenticate(self.owner)
        self.client.post(f"{TASTINGS_URL}{rows[1].pk}/restore/")
        self.assert_problem(self.client.get(TRASH, {"cursor": cursor}), 400)

    def test_one_replaced_occurrence_rejects_all_and_allows_new_confirmation(self):
        first, stale = self.create_rows(2)
        path = f"{TASTINGS_URL}{stale.pk}/"
        for action in ("restore/", "trash/"):
            self.assertEqual(self.client.post(path + action).status_code, 204)
        self.assert_problem(self.purge([first, stale]), 409)
        self.assertEqual(Tasting.objects.count(), 2)
        self.assertFalse(PurgedReceipt.objects.exists())
        stale.refresh_from_db()
        self.assertEqual(self.purge([first, stale]).status_code, 204)
        self.assert_problem(self.client.get(f"/api/v2/tastings/{first.pk}/state/"), 404)

    def test_matching_confirmations_ignore_active_foreign_and_absent_rows(self):
        own, active = self.create_rows(2)
        self.assertEqual(
            self.client.post(f"{TASTINGS_URL}{active.pk}/restore/").status_code, 204
        )
        tea = Tea.objects.create(
            owner=User.objects.create_user("other"), name="Other", type=self.tea.type
        )
        foreign = self.create_rows(1, tea=tea)[0]
        missing = Tasting(pk=foreign.pk + 1, entry_version=uuid4())
        self.assertEqual(self.purge([foreign, own, active, missing]).status_code, 204)
        self.assertEqual(PurgedReceipt.objects.get().tasting_id, own.pk)
        self.assertCountEqual(
            Tasting.objects.values_list("pk", flat=True), [active.pk, foreign.pk]
        )

    def test_invalid_confirmation_and_denied_access_leave_rows_and_receipts(self):
        row = self.create_rows(1)[0]
        for ids, versions in [
            ([], {}),
            ([row.pk] * 101, {str(row.pk): str(row.entry_version)}),
            ([row.pk], {}),
            ([row.pk], {str(row.pk): "bad"}),
            ([True], {"True": str(row.entry_version)}),
        ]:
            body = {"ids": ids, "entry_versions": versions}
            self.assert_problem(self.client.post(PURGES, body, format="json"), 400)
        self.assert_problem(
            self.client.post(PURGES, "{}", content_type="text/plain"), 415
        )
        self.assert_problem(self.client.post(PURGES, HTTP_ACCEPT="text/html"), 406)
        self.assert_problem(self.client.get(TRASH, HTTP_ACCEPT="text/html"), 406)
        self.client.force_authenticate(None)
        self.assert_problem(self.client.get(TRASH), 403)
        self.assert_problem(self.purge([row]), 403)
        self.assertEqual(Tasting.objects.count(), 1)
        self.assertFalse(PurgedReceipt.objects.exists())

    def test_failed_delete_rolls_back_the_receipt(self):
        row = self.create_rows(1)[0]
        with patch(
            "django.db.models.query.QuerySet.delete",
            side_effect=RuntimeError("failure"),
        ):
            self.assert_problem(self.purge([row]), 500)
        self.assertEqual(Tasting.objects.get().entry_version, row.entry_version)
        self.assertFalse(PurgedReceipt.objects.exists())
