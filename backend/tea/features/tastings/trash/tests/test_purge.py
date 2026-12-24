from concurrent.futures import ThreadPoolExecutor

from django.contrib.auth.models import User
from django.db import connections, transaction
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.features.wheels.models import WheelVersion
from tea.tests.fixtures import TASTINGS_URL, payload


class TrashTests(TransactionTestCase):
    def test_scoped_purge(self):
        client = APIClient()
        owner = User.objects.create_user("test")
        other = User.objects.create_user("other")
        ids = []
        for user in [owner, owner, owner, other]:
            client.force_authenticate(user)
            pk = client.post(TASTINGS_URL, payload(), format="json").json()["id"]
            ids.append(pk)
            self.assertEqual(client.post(f"{TASTINGS_URL}{pk}/trash/").status_code, 204)
        client.force_authenticate(owner)
        self.assertEqual(
            client.post(f"{TASTINGS_URL}{ids[3]}/restore/").status_code, 404
        )

        def empty():
            try:
                worker = APIClient()
                worker.force_authenticate(owner)
                return worker.post(
                    "/api/v1/trash/empty/",
                    {"ids": [ids[0], ids[1], ids[3]]},
                    format="json",
                ).status_code
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            with transaction.atomic():
                self.assertEqual(
                    client.post(f"{TASTINGS_URL}{ids[0]}/restore/").status_code, 204
                )
                future = pool.submit(empty)
            self.assertEqual(future.result(), 204)
        self.assertEqual(
            set(Tasting.objects.values_list("id", flat=True)), set(ids) - {ids[1]}
        )
        self.assertEqual(
            client.get("/api/v1/trash/").json()["results"][0]["id"], ids[2]
        )
        self.assertEqual(Tea.objects.count(), 4)
        self.assertEqual(WheelVersion.objects.count(), 1)
        self.assertEqual(Pick.objects.count(), 6)
        self.assertEqual(ObservationGroup.objects.count(), 6)
