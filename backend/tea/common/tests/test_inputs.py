from django.test import SimpleTestCase
from rest_framework import serializers

from tea.common.serializers import StrictFieldsMixin


class InputSerializer(StrictFieldsMixin, serializers.Serializer):
    key = serializers.IntegerField(read_only=True)
    name = serializers.CharField()


class StrictFieldsTests(SimpleTestCase):
    def test_invalid_shapes(self):
        for value in ([], 1, "tea", {"extra": 1}, {"name": "a", "key": 3}):
            with self.subTest(value=value):
                data = InputSerializer(data=value)
                self.assertFalse(data.is_valid())
                self.assertEqual(data.errors, {"detail": "Unexpected fields"})
