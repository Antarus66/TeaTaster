from uuid import uuid4

from django.contrib.auth.models import User
from django.test import TestCase
from django.utils.timezone import now

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import Tasting
from tea.features.wheels.seeding import seed

TEAS = "/api/v1/teas/"
BIN = "/api/v1/trash/"
EMPTY = BIN + "empty/"
HISTORY = "/api/v1/tastings/"


class PrivateAPI(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = User.objects.create_user("owner")
        cls.other = User.objects.create_user("other")
        cls.kind = TeaType.objects.first()
        cls.wheel = seed()

    def setUp(self):
        self.client.force_login(self.owner)

    def teas(self, count):
        return Tea.objects.bulk_create(
            [Tea(name="Tie", owner=self.owner, type=self.kind) for _ in range(count)]
        )

    def trash(self, count):
        tea = self.teas(1)[0]
        stamp = now()
        return Tasting.objects.bulk_create(
            [
                Tasting(
                    owner=self.owner,
                    tea=tea,
                    wheel=self.wheel,
                    draft_id=uuid4(),
                    started_at=stamp,
                    deleted_at=stamp,
                    entry_version=uuid4(),
                    tracking=False,
                )
                for _ in range(count)
            ]
        )

    def test_collection_contract(self):
        self.assertEqual(self.client.get(TEAS).json(), {"results": [], "next": None})
        rows = self.teas(100)
        self.assertIsNone(self.client.get(TEAS).json()["next"])
        rows += self.teas(1)
        first = self.client.get(TEAS).json()
        self.assertEqual(
            [x["id"] for x in first["results"]], [x.pk for x in rows[:100]]
        )
        params = {"cursor": first["next"]}
        last = self.client.get(TEAS, params).json()
        self.assertEqual([x["id"] for x in last["results"]], [rows[-1].pk])
        self.assertIsNone(last["next"])
        for path, query in [
            (TEAS, {"cursor": "bad"}),
            (BIN, params),
            (TEAS, params | {"archived": "true"}),
        ]:
            self.assertEqual(self.client.get(path, query).status_code, 400)
        self.client.force_login(self.other)
        self.assertEqual(self.client.get(TEAS, params).status_code, 400)
        self.client.force_login(self.owner)
        Tea.objects.update(archived_at=now())
        self.assertEqual(self.client.get(TEAS, params).status_code, 400)
        archived = self.client.get(TEAS, {"archived": "true"}).json()
        self.assertEqual(len(archived["results"]), 100)
        end = self.client.get(TEAS, {"archived": "true", "cursor": archived["next"]})
        self.assertEqual([x["id"] for x in end.json()["results"]], [rows[-1].pk])
        self.assertIsNone(end.json()["next"])

    def test_bin_and_purge(self):
        rows = self.trash(201)
        first = self.client.get(BIN).json()
        # Session, user, scoped boundary and page with tea.
        with self.assertNumQueries(4):
            second = self.client.get(BIN, {"cursor": first["next"]}).json()
        last = self.client.get(BIN, {"cursor": second["next"]}).json()
        self.assertIsNone(last["next"])
        self.assertEqual(
            [x["id"] for x in first["results"] + second["results"] + last["results"]],
            [x.pk for x in reversed(rows)],
        )

        def purge(ids):
            return self.client.post(
                EMPTY,
                {
                    "ids": ids,
                    "entry_versions": {
                        str(row.pk): str(row.entry_version)
                        for row in rows
                        if row.pk in ids
                    },
                },
                content_type="application/json",
            )

        ids = [row.pk for row in rows[:100]]
        for values in (
            [],
            [ids[0], 0],
            ["invalid"],
            [str(ids[0])],
            [True],
            ids + ids[:1],
        ):
            self.assertEqual(purge(values).status_code, 400)
        self.assertEqual(Tasting.objects.count(), 201)
        Tasting.objects.filter(pk=ids[0]).update(owner=self.other)
        Tasting.objects.filter(pk=ids[1]).update(deleted_at=None, entry_version=None)
        for values in (ids, ids, [ids[2], ids[2]]):
            self.assertEqual(purge(values).status_code, 204)
        self.assertEqual(
            list(
                Tasting.objects.filter(pk__in=ids)
                .order_by("pk")
                .values_list("pk", flat=True)
            ),
            ids[:2],
        )
        self.assertEqual(Tasting.objects.count(), 103)

    def test_private_headers(self):
        row = self.trash(1)[0]
        detail = f"{HISTORY}{row.pk}/"

        def check(response, status):
            self.assertEqual(response.status_code, status)
            directives = set(response["Cache-Control"].split(", "))
            self.assertTrue({"private", "no-store"} <= directives)
            self.assertNotIn("public", directives)

        check(self.client.get(TEAS.rstrip("/")), 301)
        check(self.client.get(detail), 404)
        check(self.client.post(detail + "restore/"), 204)
        for path in (TEAS, HISTORY, detail, BIN):
            result = self.client.get(path)
            check(result, 200)
            self.assertIn("Cookie", result["Vary"])
        check(
            self.client.post(EMPTY, {"ids": []}, content_type="application/json"), 400
        )
        share = detail + "share/"
        check(
            self.client.post(share, HTTP_IF_MATCH=self.client.get(share)["ETag"]), 200
        )
        self.client.force_login(self.other)
        check(self.client.get(detail), 404)
        self.client.logout()
        check(self.client.get(TEAS), 403)
        self.assertIn("no-store", self.client.get("/api/v1/session/")["Cache-Control"])
        self.assertIn(
            "no-store",
            self.client.get("/api/v1/wheels/current/").get("Cache-Control", ""),
        )
