from django.contrib.auth.models import User
from django.test import TestCase

from tea.features.collection.models import Tea, TeaType
from tea.features.collection.serializers import TeaSerializer, parse_tea
from tea.features.collection.services import locked_tea, update_locked_tea


class TeaSerializerTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.kind = TeaType.objects.first()
        cls.fields = {"name": "Jasmine", "type": cls.kind.pk}

    def test_create_and_inline_reject_extra_fields(self):
        for key in ("unknown", "id", "owner", "archived_at", "type_name", "archive"):
            with self.subTest(key=key):
                serializer = TeaSerializer(data={**self.fields, key: False})
                self.assertFalse(serializer.is_valid())
                self.assertEqual(serializer.errors, {"detail": "Unexpected fields"})

    def test_valid_years_and_optional_producer(self):
        for year in (None, 1, 9999):
            with self.subTest(year=year):
                serializer = TeaSerializer(data={**self.fields, "year": year})
                self.assertTrue(serializer.is_valid(), serializer.errors)
                self.assertEqual(serializer.validated_data["type"], self.kind)
                self.assertEqual(serializer.validated_data["year"], year)
                self.assertNotIn("producer", serializer.validated_data)

    def test_invalid_type_name_and_year(self):
        for key, value, code in (
            ("type", -1, "does_not_exist"),
            ("name", "   ", "blank"),
            ("year", 0, "min_value"),
            ("year", 10000, "max_value"),
        ):
            with self.subTest(key=key, value=value):
                serializer = TeaSerializer(data={**self.fields, key: value})
                self.assertFalse(serializer.is_valid())
                self.assertEqual(serializer.errors[key][0].code, code)

    def test_archive_changes_only_on_explicit_input(self):
        tea = Tea.objects.create(
            name="Jasmine",
            type=self.kind,
            year=2025,
            owner=User.objects.create_user("a"),
        )

        def update(**fields):
            with locked_tea(tea.owner_id, tea.pk) as locked:
                update_locked_tea(locked, parse_tea(fields, partial=True))
            tea.refresh_from_db()
            return TeaSerializer(tea).data

        self.assertIsNotNone(update(archive=True)["archived_at"])
        stamp = tea.archived_at
        update(producer="Farm")
        self.assertEqual(tea.archived_at, stamp)
        self.assertEqual(
            update(archive=False),
            {
                **self.fields,
                "id": tea.pk,
                "type_name": self.kind.name,
                "year": 2025,
                "producer": "Farm",
                "archived_at": None,
            },
        )
