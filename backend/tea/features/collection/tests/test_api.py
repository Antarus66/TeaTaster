from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from threading import Barrier

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db import connections
from django.db.models import ProtectedError
from django.test import Client, TestCase, TransactionTestCase

from tea.features.collection.models import Tea, TeaType


class TeaTests(TestCase):
    def setUp(self):
        self.member = User.objects.create_user("user")
        self.client.force_login(self.member)
        self.kind = TeaType.objects.first()

    def test_requirements(self):
        self.assertRaises(ValidationError, Tea(owner=self.member).full_clean)
        tea = Tea.objects.create(owner=self.member, type=self.kind, name="Jasmine")
        tea.full_clean()
        self.assertIsNone(tea.year)
        self.assertRaises(ProtectedError, self.kind.delete)
        path = "/admin/tea/teatype/add/"
        self.client.post(path, {"name": "Other"})
        self.assertFalse(TeaType.objects.filter(name="Other").exists())
        self.client.force_login(User.objects.create_superuser("admin"))
        self.client.post(path, {"name": "Other"})
        self.assertTrue(TeaType.objects.filter(name="Other").exists())

    def test_collection(self):
        url = "/api/v1/teas/"
        for data in [
            {"name": "  ", "type": self.kind.id},
            {"type": 999999, "name": "x"},
            {"name": "x"},
        ]:
            self.assertEqual(self.client.post(url, data).status_code, 400)
        self.assertFalse(Tea.objects.exists())
        response = self.client.post(url, {"name": "Tea", "type": self.kind.pk})
        self.assertEqual(response.status_code, 201)
        path = url + str(response.json()["id"]) + "/"
        self.assertEqual(response["Location"], path)
        self.assertEqual(self.client.get(path).json(), response.json())
        self.client.force_login(User.objects.create_user("other"))
        self.assertEqual(self.client.get(url).json(), {"results": [], "next": None})
        self.assertEqual(self.client.get(path).status_code, 404)
        self.assertEqual(
            self.client.patch(
                path, {"name": "bad"}, content_type="application/json"
            ).status_code,
            404,
        )
        self.client.force_login(self.member)
        self.assertEqual(
            self.client.patch(
                path,
                {"producer": "Farm", "archive": True},
                content_type="application/json",
            ).status_code,
            200,
        )
        self.assertEqual(self.client.get(url).json(), {"results": [], "next": None})
        self.assertEqual(self.client.get(path).json()["producer"], "Farm")

    def test_archive_list(self):
        path = "/api/v1/teas/?archived=true"
        self.assertEqual(self.client.get(path).json(), {"results": [], "next": None})
        for name in ("Zulu", "Anna"):
            tea = Tea.objects.create(name=name, type=self.kind, owner=self.member)
            self.client.patch(
                f"/api/v1/teas/{tea.pk}/",
                {"archive": True},
                content_type="application/json",
            )
        Tea.objects.create(name="Active", type=self.kind, owner=self.member)
        self.assertEqual(
            [t["name"] for t in self.client.get(path).json()["results"]],
            ["Anna", "Zulu"],
        )
        self.client.force_login(User.objects.create_user("other"))
        self.assertEqual(self.client.get(path).json(), {"results": [], "next": None})
        self.client.logout()
        self.assertIn(self.client.get(path).status_code, [401, 403])

    def test_only_owner_can_restore_without_changing_details(self):
        tea = Tea.objects.create(
            name="Jasmine", owner=self.member, type=self.kind, year=2025
        )
        url = "/api/v1/teas/"
        path = f"{url}{tea.pk}/"

        def patch(**fields):
            return self.client.patch(path, fields, content_type="application/json")

        archived = patch(archive=True)
        self.assertEqual(archived.status_code, 200)
        stamp = archived.json()["archived_at"]
        self.assertIsNotNone(stamp)
        correction = patch(archive=True, producer="Farm").json()
        self.assertEqual(correction["archived_at"], stamp)
        self.assertEqual(correction["producer"], "Farm")
        self.client.force_login(User.objects.create_user("other"))
        self.assertEqual(patch(archive=False).status_code, 404)
        self.client.logout()
        self.assertIn(patch(archive=False).status_code, [401, 403])
        self.client.force_login(self.member)
        self.assertEqual(self.client.get(url).json(), {"results": [], "next": None})
        self.assertIsNone(patch(archive=False).json()["archived_at"])
        self.assertIsNone(patch(archive=False).json()["archived_at"])
        self.assertEqual(
            self.client.get(url + "?archived=true").json(),
            {"results": [], "next": None},
        )
        (restored,) = self.client.get(url).json()["results"]
        self.assertEqual(
            (restored["id"], restored["year"], restored["producer"]),
            (tea.pk, 2025, "Farm"),
        )
        next_stamp = patch(archive=True).json()["archived_at"]
        self.assertGreater(
            datetime.fromisoformat(next_stamp), datetime.fromisoformat(stamp)
        )


class CollectionAccessTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.member = User.objects.create_user("owner")
        cls.kind = TeaType.objects.first()
        cls.fields = {"type": cls.kind.pk, "name": "Jasmine"}

    def setUp(self):
        self.client.force_login(self.member)

    def test_type_order_and_guest_access(self):
        types = "/api/v1/tea-types/"
        self.client.force_login(User.objects.create_superuser("admin"))
        self.client.post("/admin/tea/teatype/add/", {"name": "Amber"})
        self.assertTrue(TeaType.objects.filter(name="Amber").exists())
        for user in (self.member, User.objects.create_user("other")):
            self.client.force_login(user)
            self.assertEqual(
                self.client.get(types).json(),
                list(TeaType.objects.order_by("name").values("id", "name")),
            )
            self.assertEqual(self.client.post(types, {"name": "New"}).status_code, 405)
        self.client.logout()
        self.assertEqual(self.client.get(types).status_code, 403)
        self.assertEqual(
            self.client.post("/api/v1/teas/", self.fields).status_code, 403
        )
        self.assertFalse(Tea.objects.exists())

    def test_session_owner_and_restricted_methods(self):
        url = "/api/v1/teas/"
        self.assertEqual(
            self.client.post(url, {**self.fields, "owner": self.member.pk}).status_code,
            400,
        )
        created = self.client.post(url, self.fields)
        self.assertEqual(created.status_code, 201)
        tea = Tea.objects.get()
        self.assertEqual(tea.owner, self.member)
        detail = f"{url}{tea.pk}/"
        self.assertEqual(self.client.get(detail).json(), created.json())
        self.assertEqual(self.client.put(detail).status_code, 405)
        self.assertEqual(self.client.delete(detail).status_code, 405)
        self.assertTrue(Tea.objects.filter(pk=tea.pk).exists())

    def test_archived_scope_is_exact_and_pages_preload_types(self):
        url = "/api/v1/teas/"
        Tea.objects.bulk_create(
            [Tea(owner=self.member, name="Tie", type=self.kind) for _ in range(101)]
        )
        # Session, member and page with type names.
        with self.assertNumQueries(3):
            first = self.client.get(url).json()
        self.assertEqual(len(first["results"]), 100)
        for value in ("True", "1", "false"):
            with self.subTest(value=value):
                self.assertEqual(
                    self.client.get(url, {"archived": value}).json(), first
                )
        boundary = first["results"][-1]["id"]
        self.client.patch(
            f"{url}{boundary}/", {"archive": True}, content_type="application/json"
        )
        stale = self.client.get(url, {"cursor": first["next"]})
        self.assertEqual(stale.status_code, 400)
        self.assertEqual(stale.json(), {"detail": "Invalid cursor"})
        for response in (self.client.get(url), stale):
            directives = set(response["Cache-Control"].split(", "))
            self.assertTrue({"private", "no-store"} <= directives)
            self.assertNotIn("public", directives)


class ConcurrentTeaTests(TransactionTestCase):
    def setUp(self):
        self.member = User.objects.create_user("owner")
        kind, _ = TeaType.objects.get_or_create(name="Green")
        self.tea = Tea.objects.create(
            name="Jasmine", owner=self.member, type=kind, year=2025
        )

    def race(self, other):
        ready = Barrier(2, timeout=10)

        def change(data):
            try:
                client = Client()
                client.force_login(self.member)
                ready.wait()
                response = client.patch(
                    f"/api/v1/teas/{self.tea.pk}/",
                    data,
                    content_type="application/json",
                )
                self.assertEqual(response.status_code, 200)
                return response.json()
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            results = list(pool.map(change, ({"archive": True}, other)))
        self.tea.refresh_from_db()
        self.assertIsNotNone(self.tea.archived_at)
        self.assertEqual(self.tea.year, 2025)
        return results

    def test_archive_retries_share_the_first_timestamp(self):
        first, retry = self.race({"archive": True})
        self.assertEqual(first["archived_at"], retry["archived_at"])
        self.assertEqual(
            datetime.fromisoformat(first["archived_at"]), self.tea.archived_at
        )

    def test_edit_and_archive_both_persist(self):
        self.race({"producer": "Farm"})
        self.assertEqual(self.tea.producer, "Farm")
