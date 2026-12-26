"""Cross-version reads use one publication and an explicit problem format."""

from django.test import TestCase

from ..models import Head, WheelVersion
from ..seeding import seed


class VersionedWheelTests(TestCase):
    def setUp(self):
        self.current = seed()

    def test_exact_projection_and_method_discovery(self):
        for key in ["current", *WheelVersion.objects.values_list("pk", flat=True)]:
            url = f"/api/v2/wheels/{key}/"
            legacy = self.client.get(url.replace("/v2/", "/v1/"))
            data = self.client.get(url)
            self.assertEqual(data.status_code, 200)
            self.assertEqual(data.content, legacy.content)
            self.assertIn("no-store", data["Cache-Control"])
            head = self.client.head(url)
            self.assertEqual((head.status_code, head.content), (200, b""))
            self.assertEqual(head["Content-Length"], data["Content-Length"])
            options = self.client.options(url)
            self.assertEqual(options.status_code, 200)
            self.assertEqual(
                set(options["Allow"].split(", ")), {"GET", "HEAD", "OPTIONS"}
            )
            self.assertNotIn("Accept-Patch", options)
            denied = self.client.post(url)
            self.assertEqual(denied.status_code, 405)
            self.assertEqual(denied["Allow"], options["Allow"])
            self.assertEqual(denied["Content-Type"], "application/problem+json")

    def test_invalid_key_type_unknown_version_and_missing_head(self):
        Head.objects.all().delete()
        for key in ("current", self.current.pk + 100, "bad"):
            url = f"/api/v2/wheels/{key}/"
            response = self.client.get(url)
            self.assertEqual(response.status_code, 404)
            self.assertEqual(response["Content-Type"], "application/problem+json")
            self.assertEqual(
                response.json()["type"], "urn:tea-taster:problem:not-found"
            )
            self.assertEqual(self.client.head(url).content, b"")

    def test_unsupported_representation(self):
        response = self.client.get("/api/v2/wheels/current/", HTTP_ACCEPT="text/html")
        self.assertEqual(response.status_code, 406)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.assertEqual(response.json()["status"], 406)
