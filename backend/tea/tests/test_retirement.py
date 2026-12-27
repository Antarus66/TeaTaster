"""Verify the retired surface without installing any old routes."""

from django.contrib.auth.models import User
from django.test import TestCase, override_settings
from django.urls import Resolver404, resolve
from drf_spectacular.generators import SchemaGenerator
from rest_framework.test import APIClient

from config import settings
from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.tests.fixtures import payload

RETIRED = (
    "session",
    "logout",
    "tea-types",
    "teas",
    "teas/{tea}",
    "tastings",
    "tastings/{pk}",
    "tastings/{pk}/trash",
    "tastings/{pk}/restore",
    "tastings/{pk}/share",
    "public/tastings/{token}",
    "trash",
    "trash/empty",
    "wheels/current",
    "wheels/{wheel}",
)
METHODS = ("GET", "HEAD", "OPTIONS", "POST", "PUT", "PATCH", "DELETE")


@override_settings(ROOT_URLCONF=settings.ROOT_URLCONF, MIDDLEWARE=settings.MIDDLEWARE)
class RetirementTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.client.force_login(User.objects.create_user("owner"))
        draft = payload()
        response = self.client.post("/api/v2/tastings/", draft, format="json")
        self.assertEqual(response.status_code, 201)
        self.row = Tasting.objects.get()
        self.sharing = response["Location"] + "sharing/"

    def test_retired_urls_cannot_read_or_change_data(self):
        link = ShareLink.objects.create(tasting=self.row)
        ids = dict(
            pk=self.row.pk,
            tea=self.row.tea_id,
            token=link.token,
            wheel=self.row.wheel_id,
        )
        before = self.snapshot()
        for resource in RETIRED:
            path = "/api/v1/" + resource.format(**ids)
            for suffix in ("", "/"):
                with self.assertRaises(Resolver404):
                    resolve(path + suffix)
                for method in METHODS:
                    response = self.client.generic(
                        method, path + suffix, b"{}", "application/json"
                    )
                    self.assertEqual(response.status_code, 404)
                    self.assertNotIn("Location", response)
                    self.assertNotIn("text/html", response.get("Content-Type", ""))
                    self.assertIn("no-store", response["Cache-Control"])
                    if method == "HEAD":
                        self.assertEqual(response.content, b"")
                    else:
                        self.assertEqual(response.json(), {"detail": "Not found."})
        self.assertEqual(self.snapshot(), before)
        self.assertEqual(self.client.get("/api/v2/teas/").status_code, 200)

    def snapshot(self):
        return [
            list(model.objects.order_by("pk").values())
            for model in (Tea, Tasting, ShareLink)
        ]

    def test_legacy_proof_alone_or_with_current_etag_cannot_issue(self):
        tag = self.client.get(self.sharing)["ETag"]
        before = self.snapshot()
        for extra in ({}, {"HTTP_IF_MATCH": tag}):
            response = self.client.patch(
                self.sharing,
                {"enabled": True},
                format="json",
                HTTP_X_SHARE_REVISION=str(self.row.share_revision),
                **extra,
            )
            self.assertEqual(response.status_code, 400)
            self.assertEqual(response.json()["status"], 400)
        self.assertEqual(self.snapshot(), before)
        self.assertEqual(self.client.get(self.sharing)["ETag"], tag)

    def test_readiness_is_the_only_v1_schema_entry(self):
        schema = SchemaGenerator().get_schema(public=True)
        self.assertEqual(
            {path for path in schema["paths"] if path.startswith("/api/v1/")},
            {"/api/v1/ready/"},
        )
        self.assertEqual(self.client.get("/api/v1/ready/").json(), {"ready": True})
