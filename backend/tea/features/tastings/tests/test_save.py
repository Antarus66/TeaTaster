import uuid
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch

from django.contrib.auth.models import User
from django.db import connections
from django.test import TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.tastings.models import Pick, Tasting
from tea.tests.fixtures import TASTINGS_URL, payload


class Save(TransactionTestCase):
    def test_race(self):
        user = User.objects.create_user("test")
        data = payload()

        def send(body):
            try:
                client = APIClient()
                client.force_authenticate(user)
                return client.post(TASTINGS_URL, body, format="json").status_code
            finally:
                connections.close_all()

        with patch.object(Pick.objects, "bulk_create", side_effect=RuntimeError):
            self.assertRaises(RuntimeError, send, data)
        self.assertFalse(Tea.objects.exists())
        with ThreadPoolExecutor(2) as pool:
            self.assertEqual(sorted(pool.map(send, [data, data])), [200, 201])
        self.assertEqual(send({**data, "rating": 4}), 409)
        self.assertEqual(Tea.objects.count(), 1)
        self.assertEqual(Tasting.objects.count(), 1)
        self.assertEqual(Pick.objects.count(), 2)
        del data["inline"]
        data.update(draft_id=str(uuid.uuid4()), tea=Tea.objects.get().pk)
        Tea.objects.update(archived_at=now())
        self.assertEqual(send(data), 400)
        Tea.objects.update(archived_at=None, owner=User.objects.create_user("other"))
        self.assertEqual(send(data), 400)
