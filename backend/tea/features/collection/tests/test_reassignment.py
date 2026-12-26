from concurrent.futures import ThreadPoolExecutor

from django.contrib.auth.models import User
from django.db import connection, connections, transaction

from tea.tests.contention import ContentionCase

from ..models import Tea, TeaType

TEAS = "/api/v2/teas/"


class TypeReassignmentTests(ContentionCase):
    def setUp(self):
        self.owner = User.objects.create_user("owner")
        self.original = TeaType.objects.create(name="Original")
        self.replacement = TeaType.objects.create(name="Replacement")
        self.tea = Tea.objects.create(
            owner=self.owner, type=self.original, name="Jasmine"
        )
        self.path = f"{TEAS}{self.tea.pk}/"
        self.patch = self.reassign(self.path, self.replacement)

    def reassign(self, path, kind):
        tag = self.submit(path, method="get")["ETag"]
        return path, {"type": kind.pk}, "patch", {"HTTP_IF_MATCH": tag}

    def submit(self, path, *args, **kwargs):
        if path == "rename":
            return TeaType.objects.filter(pk=self.replacement.pk).update(name="New")
        if path == "delete":
            return TeaType.objects.filter(pk=self.replacement.pk).delete()
        return super().submit(path, *args, **kwargs)

    def test_patch_waits_for_the_replacement_label_before_rendering(self):
        _, response = self.compete(("rename",), self.patch)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["type_name"], "New")
        current = self.submit(self.path, method="get")
        self.assertEqual(response.json(), current.json())
        self.assertEqual(response["ETag"], current["ETag"])

    def test_create_waits_for_the_selected_label_before_rendering(self):
        create = (TEAS, {"type": self.replacement.pk, "name": "Jade"})
        _, response = self.compete(("rename",), create)
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json()["type_name"], "New")

    def test_legacy_reassignment_preserves_form_coercion_and_waits_for_rename(self):
        patch = (
            self.path.replace("v2", "v1"),
            {"type": str(self.replacement.pk)},
            "patch",
        )
        _, response = self.compete(("rename",), patch)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["type_name"], "New")

    def test_concurrent_deletion_rejects_reassignment_without_mutation(self):
        _, response = self.compete(("delete",), self.patch)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response["Content-Type"], "application/problem+json")
        self.tea.refresh_from_db()
        self.assertEqual(self.tea.type_id, self.original.pk)

    def test_reciprocal_type_changes_can_share_both_type_rows(self):
        other = Tea.objects.create(
            owner=self.owner, type=self.replacement, name="Other"
        )
        swap = self.reassign(f"{TEAS}{other.pk}/", self.original)

        def reverse_change():
            try:
                with transaction.atomic(), connection.cursor() as cursor:
                    cursor.execute("SET LOCAL lock_timeout = '2s'")
                    return self.submit(*swap)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool, transaction.atomic():
            first = self.submit(*self.patch)
            second = pool.submit(reverse_change).result(timeout=5)
        self.assertEqual((first.status_code, second.status_code), (200, 200))
        self.tea.refresh_from_db()
        other.refresh_from_db()
        self.assertEqual(self.tea.type_id, self.replacement.pk)
        self.assertEqual(other.type_id, self.original.pk)
