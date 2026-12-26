from django.contrib.auth.models import User
from django.test import TestCase

from tea.features.wheels.models import CatalogNode, Head, WheelVersion

from ..seeding import seed


class AdminTests(TestCase):
    def test_admin(self):
        base = seed().pk
        path = "/admin/tea/catalognode/"
        self.client.force_login(User.objects.create_user("test"))
        self.assertEqual(self.client.get(path).status_code, 302)
        self.client.force_login(User.objects.create_superuser("admin"))
        data = dict(
            en="New",
            cs="Nový",
            ua="Нове",
            kind="leaf",
            position=1,
            color="#ffeeaa",
            revision=base,
        )
        self.assertEqual(self.client.post(path + "add/", data).status_code, 302)
        node = CatalogNode.objects.get(en="New")
        url = path + str(node.pk) + "/change/"
        delete_url = path + str(node.pk) + "/delete/"
        self.assertEqual(self.client.post(delete_url, {"post": "yes"}).status_code, 403)
        self.assertContains(self.client.post(url, data), "Catalog changed")
        self.assertEqual(WheelVersion.objects.count(), 2)
        node.refresh_from_db()
        self.assertEqual(node.en, "New")
        for index, change in enumerate(
            [
                dict(cs="Novinka"),
                dict(en="Edited", ua="Зміна"),
                dict(parent=CatalogNode.objects.get(seed="berries").pk),
                dict(position=0),
                dict(color="#abcdef"),
                dict(retired=True),
                dict(retired=False),
            ]
        ):
            data.update(change, revision=Head.objects.get().current_id)
            response = self.client.post(url, data)
            self.assertEqual(response.status_code, 302)
            self.assertEqual(WheelVersion.objects.count(), 3 + index)
            node.refresh_from_db()
            for key, value in change.items():
                self.assertEqual(
                    getattr(node, "parent_id" if key == "parent" else key), value
                )
