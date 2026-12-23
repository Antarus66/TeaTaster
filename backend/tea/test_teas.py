from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.db.models import ProtectedError
from django.test import TestCase

from .models import Tea, TeaType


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
            self.client.patch(f"/api/v1/teas/{tea.pk}/", {"archive": True}, content_type="application/json")
        Tea.objects.create(name="Active", type=self.kind, owner=self.member)
        self.assertEqual([t['name'] for t in self.client.get(path).json()["results"]], ["Anna", "Zulu"])
        self.client.force_login(User.objects.create_user("other"))
        self.assertEqual(self.client.get(path).json(), {"results": [], "next": None})
        self.client.logout()
        self.assertIn(self.client.get(path).status_code, [401, 403])

    def test_only_owner_can_restore_without_changing_details(self):
        tea = Tea.objects.create(name="Jasmine", owner=self.member, type=self.kind, year=2025)
        url = "/api/v1/teas/"
        path = f"{url}{tea.pk}/"

        def patch(**fields):
            return self.client.patch(path, fields, content_type="application/json")

        self.assertEqual(patch(archive=True).status_code, 200)
        self.assertIsNotNone(patch(producer="Farm").json()["archived_at"])
        self.client.force_login(User.objects.create_user("other"))
        self.assertEqual(patch(archive=False).status_code, 404)
        self.client.logout()
        self.assertIn(patch(archive=False).status_code, [401, 403])
        self.client.force_login(self.member)
        self.assertEqual(self.client.get(url).json(), {"results": [], "next": None})
        self.assertIsNone(patch(archive=False).json()["archived_at"])
        self.assertEqual(self.client.get(url + "?archived=true").json(), {"results": [], "next": None})
        restored, = self.client.get(url).json()["results"]
        self.assertEqual((restored["id"], restored["year"], restored["producer"]), (tea.pk, 2025, "Farm"))
