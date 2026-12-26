from datetime import date
from uuid import uuid4

from django.contrib.auth.models import AnonymousUser, User
from django.test import TestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import Tasting
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, payload

from ..exceptions import TastingInputError
from ..queries import (
    active_tastings,
    get_timeline,
    tasting_details,
    with_tasting_details,
)
from ..serializers import (
    TastingResultSerializer,
    TimelineFiltersSerializer,
    TimelineSerializer,
)


class QueryTests(TestCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.other = User.objects.create_user("other")
        self.client = APIClient()

    def save(self, body, user=None):
        self.client.force_authenticate(user or self.owner)
        created = self.client.post(TASTINGS_URL, body, format="json")
        self.assertEqual(created.status_code, 201)
        return created.json()["id"]

    def timeline(self, **filters):
        serializer = TimelineFiltersSerializer(data=filters)
        serializer.is_valid(raise_exception=True)
        return TimelineSerializer(
            get_timeline(self.owner, serializer.validated_data)
        ).data

    def test_owner_scope_and_detail_loading(self):
        first = self.save(payload())
        second = self.save(payload())
        self.save(payload(), self.other)
        Tasting.objects.filter(pk=second).update(
            deleted_at=now(), entry_version=uuid4()
        )
        self.assertFalse(active_tastings(AnonymousUser()).exists())
        self.assertEqual(
            active_tastings(self.owner).select_for_update().get().pk, first
        )
        with self.assertNumQueries(3):
            record = tasting_details(self.owner).get()
        with self.assertNumQueries(0):
            detail = TastingResultSerializer(record).data
        self.assertEqual(detail["id"], first)
        self.assertEqual(len(detail["groups"]), 2)
        self.assertNotIn("choices", detail)

    def test_details_preserve_the_supplied_scope(self):
        owned = self.save(payload())
        foreign = self.save(payload(), self.other)
        deleted = self.save(payload())
        Tasting.objects.filter(pk=deleted).update(
            deleted_at=now(), entry_version=uuid4()
        )
        link = ShareLink.objects.create(tasting_id=foreign)
        for rows, expected in (
            (Tasting.objects.none(), []),
            (active_tastings(self.owner), [owned]),
            (active_tastings(self.other), [foreign]),
            (Tasting.objects.filter(deleted_at__isnull=False), [deleted]),
            (Tasting.objects.filter(sharelink__token=link.token), [foreign]),
        ):
            with self.subTest(expected=expected):
                with self.assertNumQueries(0):
                    loaded = with_tasting_details(rows)
                self.assertEqual([row.pk for row in loaded], expected)

    def test_filters_use_only_active_owner_choices_across_versions(self):
        body = payload()
        original = self.save(body)
        lemon = CatalogNode.objects.get(seed="lemon")
        lemon.en = "Latest"
        lemon.color = "#665544"
        publish(lemon, body["wheel"])
        data = payload()
        rose = CatalogNode.objects.get(seed="rose")
        data["groups"][0]["picks"].append(str(rose.pk))
        latest = self.save(data | {"rating": 4})
        other = payload()
        lime = str(CatalogNode.objects.get(seed="lime").pk)
        other["groups"][0]["picks"].append(lime)
        self.save(other, self.other)
        deleted = self.save(other)
        Tasting.objects.filter(pk=deleted).update(
            deleted_at=now(), entry_version=uuid4()
        )

        timeline = self.timeline()
        cards = {c["id"]: c for c in timeline["results"]}
        self.assertEqual(set(cards), {original, latest})
        self.assertEqual(cards[original]["choices"][0]["en"], "Lemon")
        self.assertEqual(cards[latest]["choices"][0]["color"], "#665544")
        self.assertEqual(
            [c["id"] for c in cards[latest]["choices"]], [str(lemon.id), str(rose.id)]
        )
        choices = {c["id"]: c["en"] for c in timeline["aromas"]}
        self.assertEqual(choices, {str(lemon.id): "Latest", str(rose.id): rose.en})
        empty = self.timeline(rating=1)
        self.assertEqual(empty["total"], 0)
        self.assertEqual(empty["aromas"], timeline["aromas"])

    def test_local_midnight_with_a_long_day_and_default_utc(self):
        for timestamp in (
            "2026-10-24T21:59:59Z",
            "2026-10-24T22:00:00Z",
            "2026-10-25T22:59:59Z",
            "2026-10-25T23:00:00Z",
        ):
            self.save(payload() | {"started_at": timestamp})
        bounds = {"start": "2026-10-25", "end": "2026-10-25"}
        local = self.timeline(**bounds, zone="Europe/Prague")
        utc = self.timeline(**bounds)
        self.assertEqual(
            [row["started_at"] for row in local["results"]],
            ["2026-10-25T22:59:59Z", "2026-10-24T22:00:00Z"],
        )
        self.assertEqual(
            [row["started_at"] for row in utc["results"]],
            ["2026-10-25T23:00:00Z", "2026-10-25T22:59:59Z"],
        )
        for filters in ({"zone": "invalid/zone"}, {"end": date.max, "zone": "UTC"}):
            with self.assertRaisesMessage(
                TastingInputError, "Invalid local date or zone"
            ):
                get_timeline(self.owner, filters)

    def test_constant_query_count_and_tie_breaks(self):
        start = "2026-12-01T10:00:00Z"
        first = self.save(payload() | {"started_at": start})
        with self.assertNumQueries(5):
            self.timeline()
        ids = [self.save(payload() | {"started_at": start}) for _ in range(20)]
        with self.assertNumQueries(5):
            page = self.timeline()
        self.assertEqual(page["total"], 21)
        self.assertEqual([r["id"] for r in page["results"]], ids[::-1])
        self.assertNotIn("wheel", page["results"][0])
        self.assertEqual(self.timeline(page=2)["results"][0]["id"], first)

    def test_combined_filters_with_equal_labels_keep_two_distinct_ids(self):
        body = payload()
        leaf = CatalogNode.objects.get(seed="rose")
        leaf.en = "Lemon"
        version = publish(leaf, body["wheel"])
        body["inline"]["producer"] = "Farm"
        body.update(wheel=version.pk, rating=4, started_at="2026-03-29T21:59:59Z")
        body["groups"][0]["picks"].append(str(leaf.id))
        pk = self.save(body)
        filters = dict(
            name="TEA",
            producer="fa",
            type=body["inline"]["type"],
            rating=4,
            aroma=str(leaf.id),
            start="2026-03-29",
            end="2026-03-29",
            zone="Europe/Prague",
        )
        filtered = self.timeline(**filters)
        self.assertEqual(filtered["total"], 1)
        self.assertEqual(filtered["results"][0]["id"], pk)
        choices = filtered["results"][0]["choices"]
        self.assertEqual([item["en"] for item in choices], ["Lemon", "Lemon"])
        self.assertNotEqual(choices[0]["id"], choices[1]["id"])
        Tasting.objects.filter(pk=pk).update(started_at="2026-03-29T22:00:00Z")
        self.assertEqual(self.timeline(**filters)["total"], 0)
