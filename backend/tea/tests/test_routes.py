from importlib import reload
from unittest.mock import patch

from django.db import DatabaseError
from django.test import SimpleTestCase, TestCase
from django.urls import resolve, reverse

from tea.tests import fixtures


class RoutingTests(SimpleTestCase):
    def test_reverse_names(self):
        for provider in ("github", "facebook", "google"):
            name = f"{provider}_callback"
            url = reverse(name)
            self.assertEqual(url, f"/accounts/{provider}/login/callback/")
            self.assertEqual(resolve(url).url_name, name)
        self.assertEqual(reverse("admin:index"), "/admin/")

    def test_fixtures_import_without_database(self):
        reload(fixtures)

    @patch("config.health.MigrationExecutor")
    def test_pending_and_unavailable(self, executor):
        executor.return_value.migration_plan.return_value = [object()]
        for error in (None, DatabaseError()):
            executor.side_effect = error
            response = self.client.get("/api/v1/ready/")
            self.assertEqual(response.status_code, 503)
            self.assertEqual(response.json(), {"ready": False})
            head = self.client.head("/api/v1/ready/")
            self.assertEqual((head.status_code, head.content), (503, b""))


class ReadinessTests(TestCase):
    def test_migrated(self):
        response = self.client.get("/api/v1/ready/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"ready": True})

    def test_options_patch(self):
        from django.contrib.auth.models import User

        self.client.force_login(User.objects.create_user("member"))
        for resource in ("teas/1", "tastings/1", "tastings/1/share"):
            for method in (self.client.options, self.client.put):
                response = method(f"/api/v1/{resource}/")
                self.assertIn("PATCH", response["Allow"])
                self.assertIn("application/json", response["Accept-Patch"])
        self.assertNotIn("Accept-Patch", self.client.options("/api/v1/teas/"))
