"""Exercise the same saved observations through both result readers."""

from uuid import UUID

from django.db import connection
from django.test import TestCase
from django.test.utils import CaptureQueriesContext
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.sharing.queries import get_shared_tasting
from tea.features.sharing.serializers import PublicTastingSerializer
from tea.features.tastings.models import Pick, Tasting
from tea.features.tastings.queries import tasting_details
from tea.features.tastings.serializers import TastingResultSerializer
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, accepted_member, payload

SIZES = (1, 5, 20)


def observations(size):
    body = payload()
    lemon = body["groups"][0]["picks"][0]
    rose = str(CatalogNode.objects.get(seed="rose").pk)
    groups = []
    for number in range(1, size + 1):
        group = {
            "picks": [lemon, rose] if number % 2 else [rose, lemon],
            "number": number,
            "temperature": 80 + number,
            "seconds": number * 10,
            "volume": None,
            "weight": 4.5,
        }
        if number % 2:
            group["intensities"] = {lemon: number % 5 + 1}
        groups.append(group)
    if not size:
        groups.append(
            {
                "picks": [rose, lemon],
                "temperature": None,
                "seconds": None,
                "volume": 150,
                "weight": None,
            }
        )
    body.update(
        draft_id=str(UUID(int=size)),
        started_at="2026-03-29T10:30:00Z",
        notes="Owner notes",
        rating=2,
        tracking=bool(size),
        groups=groups[::-1],
    )
    return body, groups


def patch_counts(queries):
    statements = [query["sql"] for query in queries]
    reads = [sql for sql in statements if sql.startswith("SELECT ")]
    updates = [sql for sql in statements if sql.startswith("UPDATE ")]
    picks = [sql for sql in reads if 'FROM "tea_pick"' in sql]
    return {
        "selects": len(reads),
        "locks": sum("FOR UPDATE" in sql for sql in reads),
        "updates": len(updates),
        "group writes": sum(
            sql.startswith('UPDATE "tea_observationgroup"') for sql in updates
        ),
        "rating writes": sum(
            sql.startswith('UPDATE "tea_tasting" SET "rating"') for sql in updates
        ),
        "pick reads": len(picks),
        "batches": sum(" IN (" in sql for sql in picks),
    }


class ResultContracts(TestCase):
    def setUp(self):
        self.owner = accepted_member("owner")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def save(self, size):
        body, groups = observations(size)
        saved = self.client.post(TASTINGS_URL, body, format="json")
        self.assertEqual(saved.status_code, 201)
        pk = saved.json()["id"]
        row = Tasting.objects.get(pk=pk)
        self.assertEqual(row.groups.count(), size or 1)
        picks = Pick.objects.filter(group__tasting=row)
        self.assertEqual(picks.count(), 2 * len(groups))
        self.assertEqual(picks.exclude(intensity=None).count(), (size + 1) // 2)
        path = f"{TASTINGS_URL}{pk}/"
        self.assertEqual(self.client.get(path).json()["groups"], groups)
        return row, path, groups

    def test_constant_rating_patch_budget(self):
        counts = {}
        for size in SIZES:
            _, path, _ = self.save(size)
            expected = self.client.get(path).json() | {"rating": 5}
            with CaptureQueriesContext(connection) as captured:
                result = self.client.patch(path, {"rating": 5}, format="json")
            counts[size] = patch_counts(captured)
            self.assertEqual(result.status_code, 200)
            self.assertEqual(result.json(), expected)
            self.assertEqual(result.json(), self.client.get(path).json())
        reads = counts[1]["selects"]
        self.assertLessEqual(reads, 4, counts)
        for actual in counts.values():
            self.assertEqual(
                actual,
                {
                    "selects": reads,
                    "locks": 1,
                    "updates": 1,
                    "rating writes": 1,
                    "group writes": 0,
                    "pick reads": 1,
                    "batches": 1,
                },
                counts,
            )

    def render(self, serializer, row):
        with self.assertNumQueries(0):
            return serializer(row).data

    def test_separate_owner_and_public_read_budgets(self):
        for size in SIZES:
            with self.subTest(size=size):
                row, path, groups = self.save(size)
                link = ShareLink.objects.create(tasting=row)
                with self.assertNumQueries(3):
                    private = tasting_details(self.owner).get(pk=row.pk)
                owner_data = self.render(TastingResultSerializer, private)
                self.assertEqual(owner_data["groups"], groups)
                with self.assertNumQueries(3):
                    shared = get_shared_tasting(link.token)
                public_data = self.render(PublicTastingSerializer, shared)
                self.assertEqual(public_data["groups"], groups)
                with self.assertNumQueries(3):
                    self.assertEqual(self.client.get(path).json(), owner_data)
                public = f"/api/v1/public/tastings/{link.token}/"
                with self.assertNumQueries(3):
                    self.assertEqual(APIClient().get(public).json(), public_data)

    def test_lazy_picks_trip_the_serialization_check(self):
        row, _, _ = self.save(5)
        lazy = (
            tasting_details(self.owner)
            .prefetch_related(None)
            .prefetch_related("groups")
        )
        record = lazy.get(pk=row.pk)
        with self.assertRaisesRegex(AssertionError, "5 queries executed, 0 expected"):
            self.render(TastingResultSerializer, record)

    def test_notes_and_out_of_order_measurements_match_fresh_reads(self):
        _, path, groups = self.save(5)
        expected = self.client.get(path).json()
        notes = "  new notes\n"
        changes = {
            "notes": notes,
            "groups": [
                {"number": 5, "volume": 130},
                {"number": 1, "temperature": None},
            ],
        }
        groups[4]["volume"] = 130
        groups[0]["temperature"] = None
        with CaptureQueriesContext(connection) as captured:
            result = self.client.patch(path, changes, format="json")
        counts = patch_counts(captured)
        self.assertEqual(counts["group writes"], 2, counts)
        self.assertEqual(counts["updates"], 3, counts)
        self.assertEqual(counts["locks"], 1, counts)
        self.assertEqual(result.status_code, 200)
        self.assertEqual(result.json(), expected | {"notes": notes, "groups": groups})
        self.assertEqual(result.json(), self.client.get(path).json())

    def test_late_group_error_preserves_metadata_and_grant(self):
        row, path, _ = self.save(5)
        ShareLink.objects.create(tasting=row, include_notes=True)
        before = self.client.get(path).json()
        grant = self.client.get(path + "share/").json()
        changes = {
            "groups": [{"number": 1, "weight": 3}, {"number": 6, "weight": 4}],
            "notes": "changed",
            "rating": 3,
        }
        response = self.client.patch(path, changes, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.json(), ["Expected distinct existing groups and measurements"]
        )
        self.assertEqual(self.client.get(path).json(), before)
        self.assertEqual(self.client.get(path + "share/").json(), grant)

    def test_archived_tea_with_pinned_wheel_and_both_consent_states(self):
        for size in (0, 5):
            with self.subTest(tracked=bool(size)):
                row, path, groups = self.save(size)
                pinned = row.wheel
                leaf = CatalogNode.objects.get(seed="lemon")
                leaf.en = f"Updated {size}"
                publish(leaf, row.wheel_id)
                archived = now()
                Tea.objects.filter(pk=row.tea_id).update(archived_at=archived)
                tea = {
                    "name": "Tea",
                    "type_name": "Green",
                    "producer": "",
                    "year": None,
                }
                wheel = {"revision": pinned.revision, "root": pinned.display_root}
                self.assertEqual(
                    self.client.get(path).json(),
                    {
                        "id": row.pk,
                        "tea": tea
                        | {
                            "id": row.tea_id,
                            "type": row.tea.type_id,
                            "archived_at": archived.isoformat().replace("+00:00", "Z"),
                        },
                        "started_at": "2026-03-29T10:30:00Z",
                        "saved_at": row.saved_at.isoformat().replace("+00:00", "Z"),
                        "tracking": bool(size),
                        "rating": 2,
                        "notes": "Owner notes",
                        "groups": groups,
                        "wheel": wheel
                        | {
                            "id": pinned.pk,
                            "edition": {
                                "key": "room",
                                "name": "Tea Room",
                                "style": "classic",
                                "artwork_version": 1,
                            },
                            "published": pinned.published.isoformat().replace(
                                "+00:00", "Z"
                            ),
                        },
                    },
                )
                expected = {
                    "tea": tea,
                    "started_at": "2026-03-29T10:30:00Z",
                    "tracking": bool(size),
                    "rating": 2,
                    "groups": groups,
                    "wheel": wheel,
                }
                link = ShareLink.objects.create(tasting=row)
                public = f"/api/v1/public/tastings/{link.token}/"
                guest = APIClient()
                self.assertEqual(guest.get(public).json(), expected)
                link.include_notes = True
                link.save()
                self.assertEqual(
                    guest.get(public).json(), expected | {"notes": "Owner notes"}
                )
