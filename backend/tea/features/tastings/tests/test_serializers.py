from math import inf, nan
from uuid import uuid4

from django.test import TestCase

from tea.features.wheels.models import CatalogNode
from tea.tests.fixtures import payload

from ..serializers import TastingMetadataSerializer, TastingSubmissionSerializer


class InputTests(TestCase):
    def test_numeric_fields_and_nulls(self):
        for value in (True, False, "3", 0, -1, nan, inf, -inf):
            with self.subTest(value=value):
                data = {"groups": [{"temperature": value}]}
                self.assertFalse(TastingMetadataSerializer(data=data).is_valid())
        for value in (True, "4", 2.5, 0, 6):
            with self.subTest(rating=value):
                data = {"rating": value}
                self.assertFalse(TastingMetadataSerializer(data=data).is_valid())
        for rating in (None, 1, 5):
            data = {
                "groups": [{"weight": None, "seconds": 2.5}],
                "rating": rating,
            }
            serializer = TastingMetadataSerializer(data=data)
            self.assertTrue(serializer.is_valid())
            self.assertEqual(serializer.validated_data, data)

    def test_notes_preserve_whitespace_and_length(self):
        notes = " " + "茶" * 19998 + " "
        serializer = TastingMetadataSerializer(data={"notes": notes})
        self.assertTrue(serializer.is_valid())
        self.assertEqual(serializer.validated_data["notes"], notes)
        for value in (None, notes + "x"):
            self.assertFalse(
                TastingMetadataSerializer(data={"notes": value}).is_valid()
            )

    def test_tracking_must_be_boolean_after_field_validation(self):
        data = payload()
        for value in ("true", 1):
            serializer = TastingSubmissionSerializer(data=data | {"tracking": value})
            self.assertFalse(serializer.is_valid())
            self.assertEqual(
                serializer.errors, {"non_field_errors": ["Boolean tracking required"]}
            )
        invalid = TastingSubmissionSerializer(data=data | {"tracking": 1, "rating": 0})
        self.assertFalse(invalid.is_valid())
        self.assertEqual(set(invalid.errors), {"rating"})

    def test_group_validation_and_gaps(self):
        data = payload()
        leaf = data["groups"][0]["picks"][0]
        group = {"picks": [leaf]}
        tracked = [group | {"number": 1}, group | {"number": 20}]
        self.assertTrue(
            TastingSubmissionSerializer(data=data | {"groups": tracked}).is_valid()
        )
        untracked = data | {"tracking": False, "groups": [group]}
        self.assertTrue(TastingSubmissionSerializer(data=untracked).is_valid())
        for tracking, groups in [
            (True, tracked * 2),
            (True, [group]),
            (True, [{"number": 1, "picks": [leaf, leaf.upper()]}]),
            (True, [{"number": 1, "picks": [str(uuid4())]}]),
            (False, [group, group]),
            (False, tracked[:1]),
        ]:
            with self.subTest(tracking=tracking, groups=groups):
                submission = data | {"tracking": tracking, "groups": groups}
                self.assertFalse(
                    TastingSubmissionSerializer(data=submission).is_valid()
                )

    def test_intensities_match_normalized_group_keys(self):
        data = payload()
        first, second = data["groups"]
        lemon = first["picks"][0]
        rose = str(CatalogNode.objects.get(seed="rose").id)
        second["picks"].append(rose)
        for value in (1, 5):
            first["intensities"] = {lemon.upper(): value}
            self.assertTrue(TastingSubmissionSerializer(data=data).is_valid())
        for strengths in (
            {lemon: 1, lemon.replace("-", ""): 2},
            {rose: 5},
            {"bad": 3},
            {lemon: 0},
            {lemon: 6},
        ):
            with self.subTest(strengths=strengths):
                first["intensities"] = strengths
                self.assertFalse(TastingSubmissionSerializer(data=data).is_valid())
