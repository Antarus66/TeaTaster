from concurrent.futures import ThreadPoolExecutor
from threading import Event

from django.db import close_old_connections, transaction
from django.test import TransactionTestCase
from rest_framework.test import APIClient

from tea.features.accounts.models import Identity
from tea.features.memberships.models import SubscriptionPlan
from tea.features.memberships.services import lock_plan_catalog
from tea.tests.fixtures import accepted_member


class PlanMatrixConcurrencyTests(TransactionTestCase):
    def setUp(self):
        self.admin = accepted_member("plan-admin")
        self.admin.is_staff = True
        self.admin.is_superuser = True
        self.admin.save()
        Identity.objects.create(user=self.admin)
        for key, name, priority in (("free", "Free", 0), ("lover", "Lover", 10)):
            SubscriptionPlan.objects.update_or_create(
                key=key,
                defaults={
                    "name": name,
                    "priority": priority,
                    "benefits": [],
                    "is_active": True,
                },
            )

    def test_creation_before_save_forces_stale_matrix_rejection(self):
        client = APIClient()
        client.force_authenticate(self.admin)
        path = "/api/v2/admin/memberships/matrix/"
        before = client.get(path)
        data = {
            "plans": [{"key": p["key"], "benefits": []} for p in before.json()["plans"]]
        }
        locked = Event()
        proceed = Event()

        def create_plan():
            close_old_connections()
            try:
                with transaction.atomic():
                    lock_plan_catalog()
                    SubscriptionPlan.objects.create(key="new", name="New", priority=40)
                    locked.set()
                    if not proceed.wait(10):
                        raise TimeoutError("matrix request did not start")
            finally:
                close_old_connections()

        def update_matrix():
            close_old_connections()
            try:
                if not locked.wait(10):
                    raise TimeoutError("plan lock was not held")
                proceed.set()
                other = APIClient()
                other.force_authenticate(self.admin)
                return other.patch(
                    path, data, format="json", HTTP_IF_MATCH=before["ETag"]
                ).status_code
            finally:
                close_old_connections()

        with ThreadPoolExecutor(max_workers=2) as pool:
            creation = pool.submit(create_plan)
            update = pool.submit(update_matrix)
            creation.result(timeout=20)
            self.assertEqual(update.result(timeout=20), 412)
