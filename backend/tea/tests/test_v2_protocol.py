"""Exercise the HTTP boundary without publishing fixture routes."""

from django.http import HttpResponse
from django.test import SimpleTestCase, TestCase, override_settings
from django.urls import path


def fixture_response(request, status=200):
    return HttpResponse(
        status=status,
        headers={"Cache-Control": "public, max-age=3600", "Vary": "Origin"},
    )


urlpatterns = [
    path("api/v2/fixture/<int:status>/", fixture_response),
    path("api/v2/public/fixture/", fixture_response),
    path("api/v20/fixture/", fixture_response),
    path("static/fixture.txt", fixture_response),
]


@override_settings(ROOT_URLCONF=__name__)
class CacheBoundaryTests(SimpleTestCase):
    def assert_private(self, response):
        directives = set(response["Cache-Control"].split(", "))
        self.assertTrue({"private", "no-store"} <= directives)
        self.assertNotIn("public", directives)
        self.assertTrue({"Cookie", "Accept"} <= set(response["Vary"].split(", ")))

    def test_v2_success_denial_and_errors_override_public_caching(self):
        for status in (200, 204, 403, 404, 500):
            with self.subTest(status=status):
                response = self.client.get(f"/api/v2/fixture/{status}/")
                self.assertEqual(response.status_code, status)
                self.assert_private(response)
                self.assertIn("Origin", response["Vary"])
        self.assert_private(self.client.get("/api/v2/public/fixture/"))

    def test_v2_redirects_and_unknown_paths_are_private(self):
        redirect = self.client.get("/api/v2/fixture/200")
        self.assertEqual(redirect.status_code, 301)
        self.assertEqual(redirect["Location"], "/api/v2/fixture/200/")
        self.assert_private(redirect)
        missing = self.client.get("/api/v2/unknown/")
        self.assertEqual(missing.status_code, 404)
        self.assert_private(missing)

    def test_static_and_unrelated_prefixes_keep_their_own_policies(self):
        for url in ("/static/fixture.txt", "/api/v20/fixture/"):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response["Cache-Control"], "public, max-age=3600")
                self.assertEqual(response["Vary"], "Origin")


class LegacyCacheTests(TestCase):
    def test_private_redirects_denials_and_public_errors_keep_v1_policy(self):
        for url, status in (
            ("/api/v1/teas", 301),
            ("/api/v1/teas/", 403),
            ("/api/v1/session/", 200),
            ("/api/v1/wheels/999999/", 404),
            ("/api/v1/public/tastings/missing/", 404),
        ):
            with self.subTest(url=url):
                response = self.client.get(url)
                self.assertEqual(response.status_code, status)
                self.assertIn("no-store", response["Cache-Control"])
                if status in {200, 403}:
                    self.assertIn("Cookie", response["Vary"])
