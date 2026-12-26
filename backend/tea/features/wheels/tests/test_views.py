from django.test import TestCase

from tea.features.wheels.models import CatalogNode

from ..seeding import seed
from ..services import publish


class WheelTests(TestCase):
    def test_reads(self):
        base = seed()
        url = "/api/v1/wheels/"

        def current():
            return self.client.get(url + "current/").json()

        old = current()
        leaf = CatalogNode.objects.get(seed="lemon")
        branch = CatalogNode.objects.get(seed="berries")
        leaf.parent = branch
        leaf.ua = "Новий"
        v = publish(leaf, base.pk)
        self.assertIn("Новий", str(current()))
        branch.retired = True
        v = publish(branch, v.pk)
        self.assertNotIn(str(leaf.pk), str(current()))
        leaf.retired = True
        v = publish(leaf, v.pk)
        branch.retired = False
        publish(branch, v.pk)
        self.assertNotIn(str(leaf.pk), str(current()))
        self.assertEqual(self.client.get(url + str(base.pk) + "/").json(), old)

    def test_guest_reads_and_unknown_version(self):
        version = seed()
        for key in ["current", str(version.pk)]:
            url = f"/api/v1/wheels/{key}/"
            response = self.client.get(url)
            self.assertEqual(response.status_code, 200)
            self.assertIn("no-store", response["Cache-Control"])
            self.assertEqual(response.json()["root"], version.display_root)
            self.assertEqual(self.client.options(url).json()["name"], "Wheel")
        missing = self.client.get(f"/api/v1/wheels/{version.pk + 1}/")
        self.assertEqual(missing.status_code, 404)
        self.assertIn("no-store", missing["Cache-Control"])
