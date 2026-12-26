from concurrent.futures import ThreadPoolExecutor

from django.contrib.auth.models import User
from django.db import connection, connections, transaction
from django.db.migrations.executor import MigrationExecutor
from django.test import TransactionTestCase
from django.utils.timezone import now
from rest_framework.test import APIClient

from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.tastings.models import ObservationGroup, Pick, PurgedReceipt, Tasting
from tea.features.wheels.models import WheelVersion
from tea.tests.fixtures import TASTINGS_URL, payload


class TrashTests(TransactionTestCase):
    def test_upgrade_versions_only_existing_trash_and_preserves_identities(self):
        client = APIClient()
        client.force_authenticate(User.objects.create_user("test"))
        active, first, last = [
            client.post(TASTINGS_URL, payload(), format="json").json()["id"]
            for _ in range(3)
        ]
        grant = ShareLink.objects.create(tasting_id=active, include_notes=True)
        fields = ("pk", "draft_id", "fingerprint", "share_revision")
        identities = list(Tasting.objects.order_by("pk").values_list(*fields))
        executor = MigrationExecutor(connection)
        latest = executor.loader.graph.leaf_nodes()
        try:
            old = executor.migrate([("tea", "0011_wheel_translations")]).apps
            old.get_model("tea", "Tasting").objects.filter(pk__in=[first, last]).update(
                deleted_at=now()
            )
        finally:
            MigrationExecutor(connection).migrate(latest)
        self.assertEqual(
            list(Tasting.objects.order_by("pk").values_list(*fields)), identities
        )
        self.assertIsNone(Tasting.objects.get(pk=active).entry_version)
        versions = set(
            Tasting.objects.exclude(pk=active).values_list("entry_version", flat=True)
        )
        self.assertNotIn(None, versions)
        self.assertEqual(len(versions), 2)
        self.assertFalse(PurgedReceipt.objects.exists())
        self.assertEqual(ShareLink.objects.get(include_notes=True).token, grant.token)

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
        confirmed = [ids[0], ids[1], ids[3]]
        versions = {
            str(row.pk): str(row.entry_version)
            for row in Tasting.objects.filter(pk__in=confirmed)
        }

        def empty():
            try:
                worker = APIClient()
                worker.force_authenticate(owner)
                return worker.post(
                    "/api/v1/trash/empty/",
                    {"ids": confirmed, "entry_versions": versions},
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
        self.assertEqual(PurgedReceipt.objects.get().tasting_id, ids[1])
        self.assertEqual(
            client.get("/api/v1/trash/").json()["results"][0]["id"], ids[2]
        )
        self.assertEqual(Tea.objects.count(), 4)
        self.assertEqual(WheelVersion.objects.count(), 1)
        self.assertEqual(Pick.objects.count(), 6)
        self.assertEqual(ObservationGroup.objects.count(), 6)
