from concurrent.futures import ThreadPoolExecutor

from django.core.exceptions import ValidationError
from django.db import DatabaseError, connections, transaction
from django.test import TestCase, TransactionTestCase

from .catalog import publish, seed
from .models import CatalogNode, Head, WheelVersion


class TreeTests(TestCase):
    def test_structure(self):
        a = CatalogNode.objects.create(en="A", ua="А", kind="category", position=0)
        b = CatalogNode.objects.create(
            en="B", ua="Б", kind="category", position=0, parent=a
        )
        self.assertNotEqual(a.id, b.id)
        a.parent = b
        self.assertRaises(ValidationError, a.full_clean)
        a.parent = None
        a.kind = "leaf"
        self.assertRaises(ValidationError, a.full_clean)
        self.assertRaises(ValidationError, b.full_clean)

    def test_immutable(self):
        version = WheelVersion.objects.create(root={})
        for operation in (
            lambda: WheelVersion.objects.update(root={"new": 1}),
            version.delete,
        ):
            with self.assertRaises(DatabaseError), transaction.atomic():
                operation()


class SeedTests(TestCase):
    def test_seed(self):
        from .catalog import read, seed

        version = seed()
        self.assertEqual(seed(), version)
        self.assertEqual(WheelVersion.objects.count(), 1)
        en, ua = [read(k)["aromas"] for k in ("en", "ua")]
        keys = {str(n.id): n.seed for n in CatalogNode.objects.all()}
        self.assertEqual(len(keys), 146)

        def compare(raw, node):
            self.assertEqual(raw.get("color", ""), node["color"])
            for child, current in zip(
                raw.get("children", []), node.get("children", []), strict=True
            ):
                key = child["name"]
                self.assertEqual(
                    (keys[current["id"]], current["en"], current["ua"]),
                    (key, en[key], ua[key]),
                )
                compare(child, current)

        compare(read("aroma-schema"), version.root)


class PublicationTests(TransactionTestCase):
    def test_race_and_rollback(self):
        from unittest.mock import patch

        base = seed().pk

        def edit(label):
            try:
                node = CatalogNode.objects.get(seed="lemon")
                node.en = label
                publish(node, base)
                return True
            except ValidationError:
                return False
            finally:
                connections.close_all()

        with patch("tea.catalog.snapshot", side_effect=RuntimeError):
            self.assertRaises(RuntimeError, edit, "Rollback")
        self.assertNotEqual(CatalogNode.objects.get(seed="lemon").en, "Rollback")
        with ThreadPoolExecutor(2) as pool:
            self.assertEqual(sum(pool.map(edit, ["A", "B"])), 1)
        self.assertEqual(WheelVersion.objects.count(), 2)


class AdminTests(TestCase):
    def test_admin(self):
        from django.contrib.auth.models import User

        base = seed().pk
        path = "/admin/tea/catalognode/"
        self.client.force_login(User.objects.create_user("test"))
        self.assertEqual(self.client.get(path).status_code, 302)
        self.client.force_login(User.objects.create_superuser("admin"))
        data = dict(
            en="New", ua="Нове", kind="leaf", position=1, color="#ffeeaa", revision=base
        )
        self.assertEqual(self.client.post(path + "add/", data).status_code, 302)
        node = CatalogNode.objects.get(en="New")
        url = path + str(node.pk) + "/change/"
        self.assertContains(self.client.post(url, data), "Catalog changed")
        for index, change in enumerate(
            [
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


class PrintTests(TestCase):
    def test_expansion(self):
        from .catalog import print_edition

        old = seed()
        version = print_edition()
        self.assertEqual(version, print_edition())
        self.assertEqual(len(old.root["children"]), 14)
        self.assertEqual(len(version.root["children"]), 16)
        leaves = CatalogNode.objects.filter(kind="leaf")
        self.assertEqual(len(set(leaves.values_list("id", flat=True))), 142)
        self.assertTrue(all(n.en and n.ua for n in leaves))
