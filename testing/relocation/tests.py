"""Test actual projections, conditional writes and disabled routes."""

from urllib.parse import parse_qs, urlsplit

from django.test import TestCase
from drf_spectacular.generators import SchemaGenerator
from rest_framework.test import APIClient

from tea.features.tastings.models import Tasting
from tea.tests.fixtures import accepted_member, payload

MEDIA = "application/vnd.tea-taster+json"
ROOT = "/api/v2/tastings/"
ALTERNATE = "/api/v2/corrections/"


class RelocationTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = accepted_member("test-owner")

    def setUp(self):
        self.client = APIClient(HTTP_ACCEPT=MEDIA)
        self.client.force_authenticate(self.owner)
        saved = self.client.post(ROOT, payload(), format="json")
        self.assertEqual(saved.status_code, 201)
        self.pk = saved.json()["data"]["id"]
        self.original = f"{ROOT}{self.pk}/"
        self.moved = f"{ALTERNATE}{self.pk}/"

    def update(self, url, tag):
        return self.client.patch(url, {"rating": 4}, format="json", HTTP_IF_MATCH=tag)

    def test_schema_registers_only_a_second_identical_patch(self):
        paths = SchemaGenerator().get_schema(public=True)["paths"]
        original = paths[ROOT + "{id}/"]["patch"]
        target = paths[ALTERNATE + "{id}/"]
        self.assertEqual(list(target), ["patch"])
        operation = target["patch"].copy()
        self.assertEqual(operation.pop("x-tea-operation"), original["operationId"])
        self.assertNotEqual(operation.pop("operationId"), original["operationId"])
        self.assertEqual(
            operation, {k: v for k, v in original.items() if k != "operationId"}
        )

    def test_unchanged_self_link_binds_each_advertised_action_to_its_tag(self):
        with self.settings(RELOCATION_PHASE="original"):
            initial = self.client.get(self.original)
            form = initial.json()["_actions"]["edit-metadata"]
            self.assertEqual(form["href"], self.original)
            self.assertEqual(self.update(self.moved, initial["ETag"]).status_code, 405)
            self.assertEqual(
                self.update(self.original, initial["ETag"]).status_code, 200
            )
            tag = self.client.get(self.original)["ETag"]
        with self.settings(RELOCATION_PHASE="moved"):
            current = self.client.get(self.original)
            body = current.json()
            self.assertEqual(body["_links"]["self"]["href"], self.original)
            self.assertEqual(body["_actions"]["edit-metadata"]["href"], self.moved)
            self.assertNotEqual(tag, current["ETag"])
            self.assertEqual(
                self.update(self.original, current["ETag"]).status_code, 405
            )
            self.assertEqual(self.update(self.moved, tag).status_code, 412)
            updated = self.update(self.moved, current["ETag"])
            self.assertEqual(updated.status_code, 200)
            self.assertEqual(updated["ETag"], self.client.get(self.original)["ETag"])
            self.assertEqual(self.client.get(self.moved).status_code, 405)

    def test_missing_action_and_malformed_success_are_distinct(self):
        with self.settings(RELOCATION_PHASE="missing"):
            detail = self.client.get(self.original)
            self.assertNotIn("edit-metadata", detail.json()["_actions"])
        with self.settings(RELOCATION_PHASE="malformed"):
            detail = self.client.get(self.original)
            updated = self.update(self.moved, detail["ETag"])
            self.assertEqual(updated.status_code, 200)
            self.assertNotIn("saved_at", updated.json()["data"])
            self.assertEqual(Tasting.objects.get(pk=self.pk).rating, 4)

    def test_reordered_next_link_matches_http_and_preserves_filters(self):
        for _ in range(20):
            self.client.post(ROOT, payload(), format="json")
        urls = []
        for phase in ("original", "moved"):
            with self.settings(RELOCATION_PHASE=phase):
                first = self.client.get(ROOT + "?name=Tea&page=1&zone=UTC")
                target = first.json()["_links"]["next"]["href"]
                self.assertEqual(first["Link"], f'<{target}>; rel="next"')
                self.assertEqual(
                    len(self.client.get(target).json()["data"]["results"]), 1
                )
                urls.append(target)
        self.assertNotEqual(*urls)
        self.assertEqual(*(parse_qs(urlsplit(url).query) for url in urls))
