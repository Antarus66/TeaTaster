import uuid

from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.seeding import print_edition
from tea.features.wheels.services import publish
from tea.tests.fixtures import TASTINGS_URL, payload

from ..serializers import TastingSubmissionSerializer as Submission


class Validation(TestCase):
    def test_observation_error_bodies_and_pinned_retired_leaves(self):
        body = payload()
        body["wheel"] = print_edition().pk
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        group = body["groups"][0]
        lemon = group["picks"][0]
        inner = str(CatalogNode.objects.get(seed="taste-sweet").pk)

        def rejected(changes, error):
            result = client.post(TASTINGS_URL, body | changes, format="json")
            self.assertEqual(result.status_code, 400)
            self.assertEqual(result.json(), error)

        invalid_uuid = ["Must be a valid UUID."]
        for field, value, error in (
            ("picks", ["bad"], {"0": invalid_uuid}),
            ("picks", [lemon, lemon.upper()], ["Repeated pick"]),
            ("intensities", {"bad": 1}, invalid_uuid),
            (
                "intensities",
                {lemon: 1, lemon.replace("-", ""): 5},
                ["Repeated intensity"],
            ),
            (
                "intensities",
                {lemon: 6},
                {lemon: ["Ensure this value is less than or equal to 5."]},
            ),
        ):
            rejected(
                {"groups": [group | {field: value}]},
                {"groups": {"0": {field: error}}},
            )
        rejected(
            {"groups": [{"number": 1, "picks": [inner], "intensities": {inner: 3}}]},
            {"non_field_errors": ["Intensity requires an outer aroma in this group"]},
        )
        outside = {"non_field_errors": ["Pick outside this wheel"]}
        rejected({"groups": [group | {"picks": [str(uuid.uuid4())]}]}, outside)
        leaf = CatalogNode.objects.get(pk=lemon)
        leaf.retired = True
        latest = publish(leaf, body["wheel"])
        rejected({"wheel": latest.pk}, outside)
        self.assertEqual(
            client.post(TASTINGS_URL, body, format="json").status_code, 201
        )

    def test_bad_strengths_reject_entire_submission(self):
        body = payload()
        body["wheel"] = print_edition().pk
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        first, other = body["groups"]
        lemon = first["picks"][0]
        rose = str(CatalogNode.objects.get(seed="rose").pk)
        other["picks"].append(rose)
        invalid = [
            None,
            [],
            "4",
            2,
            {"bad": 1},
            {rose: 2},
            {str(uuid.uuid4()): 2},
            {lemon: 1, lemon.replace("-", ""): 5},
        ]
        invalid.extend({lemon: n} for n in (0, 6, 2.5, "3", True, False, None))
        for value in invalid:
            with self.subTest(value=value):
                first["intensities"] = value
                self.assertEqual(
                    client.post(TASTINGS_URL, body, format="json").status_code, 400
                )
        for seed_name in ["taste-sweet", "character-fresh", "taste"]:
            node = str(CatalogNode.objects.get(seed=seed_name).pk)
            first.update(picks=[node], intensities={node: 4})
            self.assertEqual(
                client.post(TASTINGS_URL, body, format="json").status_code, 400
            )
        for model in [Tea, Tasting, ObservationGroup, Pick]:
            self.assertFalse(model.objects.exists())

    def test_strength_uses_pinned_version(self):
        body = payload()
        group = body["groups"][0]
        group["intensities"] = {}
        self.assertTrue(Submission(data=body).is_valid())
        lemon = CatalogNode.objects.get(seed="lemon")
        group["intensities"] = {str(lemon.id): 4}
        lemon.retired = True
        publish(lemon, body["wheel"])
        self.assertTrue(Submission(data=body).is_valid())

    def test_strict(self):
        data = payload()
        leaf = CatalogNode.objects.get(seed="lemon")
        leaf.retired = True
        publish(leaf, data["wheel"])
        self.assertTrue(Submission(data=data).is_valid())
        group = data["groups"][0]
        for bad in [
            {"rating": 0},
            {"rating": 6},
            {"rating": 2.5},
            {"tea": 4},
            {"groups": []},
            {"tracking": False},
            {"groups": [group, group]},
            {"groups": [{"picks": group["picks"]}]},
        ] + [
            {"groups": [{**group, **item}]}
            for item in [
                {"number": 21},
                {"number": 0},
                {"picks": []},
                {"weight": -1},
                {"session": 1},
                {"picks": [str(leaf.parent_id)]},
                {"picks": [str(uuid.uuid4())]},
            ]
        ]:
            self.assertFalse(Submission(data={**data, **bad}).is_valid(), bad)
