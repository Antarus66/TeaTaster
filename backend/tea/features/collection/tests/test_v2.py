from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from urllib.parse import parse_qs, urlsplit
from uuid import uuid4

from django.contrib.auth.models import User
from django.db import connections
from django.test import TestCase, TransactionTestCase
from django.urls import reverse
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.tests.fixtures import TASTINGS_URL, payload

from ..models import Tea, TeaType

TEAS = "/api/v2/teas/"
TYPES = "/api/v2/tea-types/"


class TeaResourceTests(TestCase):
    def setUp(self):
        self.member = User.objects.create_user("member")
        self.other = User.objects.create_user("other")
        self.kind = TeaType.objects.first()
        self.fields = {"type": self.kind.pk, "name": "Jasmine", "year": 2025}
        self.client = APIClient()
        self.client.force_login(self.member)
        self.created = self.client.post(TEAS, self.fields, format="json")
        self.path = self.created["Location"]

    def problem(self, response, status):
        self.assertEqual(response.status_code, status)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.assertEqual(response.json()["status"], status)
        self.assertIn("no-store", response["Cache-Control"])
        self.assertNotIn("ETag", response)
        self.assertNotIn("Location", response)
        self.assertNotIn("Jasmine", str(response.json()))

    def patch(self, tag, **fields):
        return self.client.patch(self.path, fields, format="json", HTTP_IF_MATCH=tag)

    def test_create_type_order_and_discovery(self):
        self.assertEqual(self.created.status_code, 201)
        tea = Tea.objects.get()
        self.assertEqual(tea.owner, self.member)
        self.assertEqual(reverse("v2-tea-types"), TYPES)
        self.assertEqual(reverse("v2-teas"), TEAS)
        self.assertEqual(self.path, reverse("v2-tea-detail", args=[tea.pk]))
        self.assertEqual(self.path, f"{TEAS}{tea.pk}/")
        self.assertEqual(
            self.client.get(TYPES).json(),
            list(TeaType.objects.order_by("name").values("id", "name")),
        )
        detail = self.client.get(self.path)
        self.assertEqual(detail.json(), self.created.json())
        self.assertNotIn("owner", detail.json())
        self.assertEqual(detail.json()["type_name"], self.kind.name)
        self.assertRegex(detail["ETag"], r'^"[^"]+"$')
        self.assertIn("no-transform", detail["Cache-Control"])
        for url in (TEAS, TYPES, self.path):
            get = self.client.get(url)
            head = self.client.head(url)
            self.assertEqual((head.status_code, head.content), (200, b""))
            self.assertIn("no-store", get["Cache-Control"])
            self.assertTrue({"Accept", "Cookie"} <= set(get["Vary"].split(", ")))
            for key in ("Content-Type", "Allow", "Accept-Patch", "ETag", "Vary"):
                self.assertEqual(get.get(key), head.get(key))
            options = self.client.options(url)
            self.assertEqual(options["Allow"], get["Allow"])
            if url == self.path:
                self.assertEqual(options["Accept-Patch"], "application/json")
                self.assertEqual(options["Allow"], "GET, PATCH, HEAD, OPTIONS")
            else:
                self.assertNotIn("Accept-Patch", options)
            self.problem(self.client.get(url, HTTP_ACCEPT="text/html"), 406)
        self.problem(self.client.put(self.path, {}, format="json"), 405)

    def test_access_denial_precedes_proof_and_input(self):
        guest = APIClient(enforce_csrf_checks=True)
        for url in (TEAS, TYPES, self.path):
            self.problem(guest.get(url), 403)
        self.problem(guest.post(TEAS, self.fields, format="json"), 403)
        self.problem(guest.patch(self.path), 403)
        guest.force_login(self.member)
        self.problem(guest.post(TEAS, self.fields, format="json"), 403)
        self.problem(guest.patch(self.path, HTTP_IF_MATCH="*"), 403)
        self.client.force_login(self.other)
        self.assertEqual(self.client.get(TEAS).json(), {"results": [], "next": None})
        self.problem(self.client.get(self.path), 404)
        self.problem(self.client.patch(self.path), 404)
        self.problem(
            self.client.patch(
                self.path,
                "{",
                content_type="application/json",
                HTTP_IF_MATCH="*",
                HTTP_X_SHARE_REVISION=str(uuid4()),
            ),
            404,
        )
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(Tea.objects.get().year, 2025)

    def test_input_and_condition_errors_never_mutate(self):
        tag = self.client.get(self.path)["ETag"]
        self.problem(self.client.post(TEAS, "tea", content_type="text/plain"), 415)
        self.problem(
            self.client.post(
                TEAS, {**self.fields, "owner": self.other.pk}, format="json"
            ),
            400,
        )
        self.problem(self.client.patch(self.path), 428)
        self.problem(self.patch("*", name="Bad"), 400)
        self.problem(self.patch("W/" + tag, name="Bad"), 412)
        self.problem(self.patch('"unrelated"', name="Bad"), 412)
        self.problem(
            self.client.patch(
                self.path, "tea", content_type="text/plain", HTTP_IF_MATCH=tag
            ),
            415,
        )
        self.problem(
            self.client.patch(
                self.path, HTTP_IF_MATCH=tag, HTTP_X_SHARE_REVISION=str(uuid4())
            ),
            400,
        )
        for fields in (
            {},
            {"archive": 1},
            {"archive": "true"},
            {"name": None},
            {"archived_at": None},
            {"owner": self.other.pk},
            {"year": 0, "producer": "Lost"},
            {"type": self.kind.pk + 10000},
        ):
            self.problem(self.patch(tag, **fields), 400)
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(self.client.get(self.path).json(), self.created.json())
        self.assertEqual(self.client.get(self.path)["ETag"], tag)

    def test_type_id_requires_a_json_integer_after_access_and_proof(self):
        tag = self.client.get(self.path)["ETag"]
        for invalid in (
            self.kind.pk + 0.5,
            float(self.kind.pk),
            str(self.kind.pk),
            True,
            False,
            2**63,
            0,
            -1,
        ):
            with self.subTest(value=invalid):
                fields = {**self.fields, "type": invalid}
                self.problem(self.client.post(TEAS, fields, format="json"), 400)
                self.problem(self.patch(tag, type=invalid, year=None), 400)
        self.problem(self.patch('"old"', type=1.5), 412)
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(self.client.get(self.path)["ETag"], tag)
        self.client.force_login(self.other)
        self.problem(self.patch(tag, type=1.5), 404)

    def test_archive_repeat_restore_and_save_eligibility(self):
        body = payload()
        del body["inline"]
        body["tea"] = self.created.json()["id"]
        tag = self.client.get(self.path)["ETag"]
        archived = self.patch(tag, archive=True)
        self.assertEqual(archived.status_code, 200)
        stamp = archived.json()["archived_at"]
        self.assertIsNotNone(stamp)
        self.assertNotEqual(archived["ETag"], tag)
        repeated = self.patch(archived["ETag"], archive=True)
        self.assertEqual(repeated["ETag"], archived["ETag"])
        self.assertEqual(repeated.json(), archived.json())
        updated = self.patch(repeated["ETag"], archive=True, producer="Farm")
        self.assertEqual(updated.json()["archived_at"], stamp)
        self.assertEqual(updated.json()["year"], 2025)
        self.assertEqual(updated.json()["producer"], "Farm")
        self.problem(self.patch(tag, archive=False), 412)
        self.assertEqual(self.client.get(TEAS).json()["results"], [])
        self.assertEqual(
            self.client.get(TEAS, {"archived": "true"}).json()["results"],
            [updated.json()],
        )
        self.assertEqual(
            self.client.post(TASTINGS_URL, body, format="json").status_code, 400
        )
        restored = self.patch(updated["ETag"], archive=False)
        self.assertIsNone(restored.json()["archived_at"])
        self.assertEqual(self.client.get(self.path)["ETag"], restored["ETag"])
        self.assertEqual(
            self.client.post(TASTINGS_URL, body, format="json").status_code, 201
        )

    def test_v1_edit_or_type_rename_invalidates_v2_proof(self):
        tag = self.client.get(self.path)["ETag"]
        legacy = self.path.replace("v2", "v1")
        self.assertEqual(
            self.client.patch(legacy, {"producer": "Farm"}, format="json").status_code,
            200,
        )
        self.problem(self.patch(tag, year=2020), 412)
        changed = self.client.get(self.path)
        TeaType.objects.filter(pk=self.kind.pk).update(name="Renamed")
        self.problem(self.patch(changed["ETag"], year=2020), 412)
        latest = self.client.get(self.path)
        self.assertEqual(latest.json()["type_name"], "Renamed")
        self.assertEqual(latest.json()["year"], 2025)
        new = TeaType.objects.create(name="Another")
        edited = self.patch(latest["ETag"], year=None, type=new.pk)
        self.assertEqual(edited.json()["type_name"], new.name)
        self.assertIsNone(edited.json()["year"])
        self.assertEqual(edited.json()["producer"], "Farm")
        self.assertEqual(edited["ETag"], self.client.get(self.path)["ETag"])

    def test_both_page_scopes_preserve_signed_cursor_and_links(self):
        for archived in (False, True):
            Tea.objects.bulk_create(
                [
                    Tea(
                        owner=self.member,
                        name="Tie",
                        type=self.kind,
                        archived_at=now() if archived else None,
                    )
                    for _ in range(101)
                ]
            )
            params = {"archived": str(archived).lower()}
            with self.assertNumQueries(3):
                first = self.client.get(TEAS, params)
            self.assertEqual(len(first.json()["results"]), 100)
            link, suffix = first["Link"].split(">")
            self.assertEqual(suffix, '; rel="next"')
            target = link[1:]
            self.assertEqual(urlsplit(target).path, TEAS)
            self.assertEqual(
                parse_qs(urlsplit(target).query),
                {"archived": [params["archived"]], "cursor": [first.json()["next"]]},
            )
            last = self.client.get(target)
            self.assertNotIn("Link", last)
            self.assertIsNone(last.json()["next"])
            ids = [
                row["id"] for row in first.json()["results"] + last.json()["results"]
            ]
            self.assertEqual(
                ids,
                list(
                    Tea.objects.filter(archived_at__isnull=not archived)
                    .order_by("name", "id")
                    .values_list("pk", flat=True)
                ),
            )
            changed = {
                "archived": str(not archived).lower(),
                "cursor": first.json()["next"],
            }
            self.problem(self.client.get(TEAS, changed), 400)
            self.client.force_login(self.other)
            self.problem(self.client.get(target), 400)
            self.client.force_login(self.member)


class ConcurrentResourceTests(TransactionTestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        kind, _ = TeaType.objects.get_or_create(name="Green")
        self.tea = Tea.objects.create(
            owner=self.owner, type=kind, name="Tie", year=2025
        )
        self.path = f"{TEAS}{self.tea.pk}/"
        self.client.force_login(self.owner)
        self.tag = self.client.get(self.path)["ETag"]

    def race(self, version):
        ready = Barrier(2, timeout=10)

        def write(args):
            url, data = args
            try:
                client = APIClient()
                client.force_authenticate(self.owner)
                headers = {"HTTP_IF_MATCH": self.tag} if url == self.path else {}
                ready.wait()
                return client.patch(url, data, format="json", **headers).status_code
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            outcomes = list(
                pool.map(
                    write,
                    [
                        (self.path.replace("v2", version), {"producer": "Farm"}),
                        (self.path, {"archive": True}),
                    ],
                )
            )
        self.tea.refresh_from_db()
        self.assertEqual(self.tea.year, 2025)
        self.assertEqual(self.tea.producer == "Farm", outcomes[0] == 200)
        self.assertEqual(self.tea.archived_at is not None, outcomes[1] == 200)
        return outcomes

    def test_one_conditional_write_wins(self):
        self.assertCountEqual(self.race("v2"), [200, 412])

    def test_legacy_and_conditional_writes_preserve_successful_changes(self):
        legacy, guarded = self.race("v1")
        self.assertEqual(legacy, 200)
        self.assertIn(guarded, (200, 412))
