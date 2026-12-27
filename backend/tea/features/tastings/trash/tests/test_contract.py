from uuid import uuid4

from django.contrib.auth.models import User
from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import PurgedReceipt, Tasting
from tea.features.wheels.seeding import seed

TRASH = "/api/v1/trash/"


class TrashContractTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)
        self.tea = Tea.objects.create(
            owner=self.owner, name="Tea", type=TeaType.objects.first()
        )
        self.wheel = seed()
        self.stamp = now()

    def create_rows(self, count):
        return Tasting.objects.bulk_create(
            [
                Tasting(
                    owner=self.owner,
                    tea=self.tea,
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

    def test_cursor_order_and_owner(self):
        rows = self.create_rows(100)
        self.assertIsNone(self.client.get(TRASH).json()["next"])
        rows += self.create_rows(1)
        with self.assertNumQueries(1):
            first = self.client.get(TRASH).json()
        self.assertEqual(
            [item["id"] for item in first["results"]], [row.pk for row in rows[:0:-1]]
        )
        cursor = first["next"]
        with self.assertNumQueries(2):
            last = self.client.get(TRASH, {"cursor": cursor}).json()
        self.assertIsNone(last["next"])
        self.assertEqual(last["results"][0]["id"], rows[0].pk)
        self.assertEqual(
            set(last["results"][0]),
            {"id", "tea", "started_at", "rating", "tracking", "entry_version"},
        )
        self.assertEqual(
            last["results"][0]["entry_version"], str(rows[0].entry_version)
        )
        self.assertEqual(
            self.client.get(TRASH, {"cursor": [cursor, cursor]}).status_code, 400
        )
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.get(TRASH, {"cursor": cursor}).status_code, 400)
        self.client.force_authenticate(self.owner)
        Tasting.objects.filter(pk=rows[1].pk).update(
            deleted_at=None, entry_version=None
        )
        self.assertEqual(self.client.get(TRASH, {"cursor": cursor}).status_code, 400)

    def test_purge_locks_confirmed_rows_in_ascending_order(self):
        first, untouched, last = self.create_rows(3)
        versions = {str(row.pk): str(row.entry_version) for row in [first, last]}
        body = {"ids": [last.pk, first.pk, last.pk], "entry_versions": versions}
        with CaptureQueriesContext(connection) as captured:
            response = self.client.post(TRASH + "empty/", body, format="json")
        self.assertEqual(response.status_code, 204)
        locks = [q["sql"] for q in captured if "FOR UPDATE" in q["sql"]]
        self.assertEqual(len(locks), 2)
        self.assertIn('FROM "auth_user"', locks[0])
        self.assertIn('SELECT "tea_tasting"."id"', locks[1])
        self.assertRegex(locks[1], r'ORDER BY (?:1|"tea_tasting"\."id") ASC FOR UPDATE')
        self.assertEqual(Tasting.objects.get().pk, untouched.pk)
        self.assertCountEqual(
            PurgedReceipt.objects.values_list("tasting_id", flat=True),
            [first.pk, last.pk],
        )

    def test_limit_before_deduplication(self):
        row, extra = self.create_rows(2)

        def purge(ids):
            versions = (
                {str(pk): str(row.entry_version) for pk in ids}
                if isinstance(ids, list)
                else {}
            )
            body = {"ids": ids, "entry_versions": versions}
            return self.client.post(TRASH + "empty/", body, format="json")

        for invalid in (
            [],
            None,
            True,
            [0],
            [-1],
            [1.0],
            [False],
            [str(row.pk)],
            [2**63],
            [row.pk] * 101,
        ):
            with self.subTest(ids=invalid):
                self.assertEqual(purge(invalid).status_code, 400)
                self.assertEqual(Tasting.objects.count(), 2)
        for ids in ([2**63 - 1], [row.pk] * 100, [row.pk]):
            response = purge(ids)
            self.assertEqual(response.status_code, 204)
            self.assertEqual(response.content, b"")
            self.assertIn("no-store", response["Cache-Control"])
        self.assertEqual(Tasting.objects.get().pk, extra.pk)

    def test_missing_and_malformed_proof_never_purges(self):
        row, other = self.create_rows(2)
        key = str(row.pk)
        version = str(row.entry_version)
        ids = {"ids": [row.pk]}
        malformed = [
            None,
            [],
            {},
            {key: None},
            {key: 1},
            {key: True},
            {key: "x" * 36},
            {key: version.replace("-", "")},
            {"0" + key: version},
            {str(other.pk): version},
            {key: version, str(other.pk): str(other.entry_version)},
        ]
        requests = [ids] + [dict(ids, entry_versions=proof) for proof in malformed]
        for body in requests:
            with self.subTest(body=body):
                result = self.client.post(TRASH + "empty/", body, format="json")
                self.assertEqual(result.status_code, 400)
                self.assertIsInstance(result.json()["entry_versions"], list)
        invalid = self.client.post(TRASH + "empty/", {"ids": []}, format="json")
        self.assertEqual(set(invalid.json()), {"ids"})
        self.assertEqual(Tasting.objects.count(), 2)
        self.assertFalse(PurgedReceipt.objects.exists())

    def test_one_stale_entry_protects_the_whole_batch(self):
        first, stale = self.create_rows(2)
        versions = {
            str(first.pk): str(first.entry_version),
            str(stale.pk): str(uuid4()),
        }
        body = {"ids": [first.pk, stale.pk], "entry_versions": versions}
        response = self.client.post(TRASH + "empty/", body, format="json")
        self.assertEqual(response.status_code, 409)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertEqual(Tasting.objects.count(), 2)
        self.assertFalse(PurgedReceipt.objects.exists())
