from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from unittest.mock import patch

from django.contrib.auth.models import User
from django.core.management import call_command
from django.db import DatabaseError, connections
from django.test import Client, TestCase, TransactionTestCase

from ..models import Head, Wheel, WheelVersion
from ..queries import management_rows
from ..services import (
    StaleOrderError,
    choose_default,
    publish_wheel,
    reorder_choices,
    set_availability,
)
from .test_availability import ADMIN, CURRENT

VENDOR = "application/vnd.tea-taster+json"


def identifiers():
    return {wheel.key: str(wheel.pk) for wheel in Wheel.objects.all()}


def free_ids(keys):
    return [keys[name] for name in ("shino", "room", "cloudy-mountains", "citrus")]


def premium_ids(keys):
    return [
        keys[k]
        for k in ("minimal", "lotus", "ink-currents", "ripple-pools", "mountain-fan")
    ]


class PickerOrderTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.keys = identifiers()
        cls.free = free_ids(cls.keys)
        cls.premium = premium_ids(cls.keys)
        cls.moved = [cls.free[-1], *cls.free[:-1]]
        cls.mixed = [cls.premium[i] for i in [3, 1, 2, 0, 4]]
        cls.admin = User.objects.create_superuser("order-admin")
        cls.post = {
            "action": "reorder",
            "section": "free",
            "before": cls.free,
            "order": cls.moved,
        }

    def test_initial_and_stable_across_publication_seed_and_new_offers(self):
        def ids():
            return [row["id"] for row in management_rows(Head.objects.get())]

        self.assertEqual(Head.objects.get().picker_order, {})
        self.assertEqual(ids(), self.free + self.premium)
        reorder_choices("free", self.free, self.moved)
        call_command("seed_wheel")
        new = publish_wheel(int(self.keys["citrus"]))
        self.assertEqual(ids(), self.moved + self.premium)
        self.assertEqual(
            self.client.get(CURRENT).json()["alternatives"][0]["id"], new.pk
        )
        extra = Wheel.objects.create(key="winter", name="Winter", style="classic")
        self.assertNotIn(str(extra.pk), ids())
        extra.current = WheelVersion.objects.create(
            edition=extra.edition, root=new.root
        )
        extra.save(update_fields=["current"])
        saved = ["missing", self.moved[0], *self.moved]
        Head.objects.update(picker_order={"free": saved})
        self.assertEqual(ids(), self.moved + [str(extra.pk)] + self.premium)
        with self.settings(EXCLUDED_WHEEL_KEYS=("room",)):
            self.assertNotIn(self.keys["room"], ids())
            self.assertEqual(ids()[0], self.keys["citrus"])

    def test_seed_fallback_ignores_first_offer(self):
        reorder_choices("free", self.free, self.moved)
        choose_default(int(self.keys["room"]))
        with self.settings(EXCLUDED_WHEEL_KEYS=("room",)):
            call_command("seed_wheel")
            result = self.client.get(CURRENT).json()
            self.assertEqual(result["edition"]["key"], "shino")
            self.assertEqual(result["alternatives"][0]["key"], "citrus")

    def test_private_post_csrf_and_no_op(self):
        client = Client(enforce_csrf_checks=True)
        client.force_login(self.admin)
        client.get(ADMIN)
        self.assertEqual(client.post(ADMIN, self.post).status_code, 403)
        self.assertEqual(Head.objects.get().picker_order, {})
        token = client.cookies["csrftoken"].value
        response = client.post(ADMIN, self.post, HTTP_X_CSRFTOKEN=token)
        self.assertEqual((response.status_code, response.content), (204, b""))
        self.assertIn("private", response["Cache-Control"])
        with patch.object(Head, "save") as save:
            reorder_choices("free", self.moved, self.moved)
            save.assert_not_called()
        response = client.post(ADMIN, self.post, HTTP_X_CSRFTOKEN=token)
        self.assertEqual(response.status_code, 409)
        self.assertEqual(Head.objects.get().picker_order, {"free": self.moved})

    def test_access(self):
        for name, flags in (
            ("guest", None),
            ("member", {}),
            ("staff", {"is_staff": True}),
            ("super", {"is_superuser": True}),
            ("inactive", {"is_superuser": True, "is_staff": True, "is_active": False}),
        ):
            client = Client()
            if flags is not None:
                client.force_login(User.objects.create_user(name, **flags))
            for response in (client.get(ADMIN), client.post(ADMIN, self.post)):
                self.assertEqual(response.status_code, 302)
                self.assertIn("/admin/login/", response.url)
                self.assertNotIn(b"wheel-rows", response.content)
            self.assertEqual(Head.objects.get().picker_order, {})

    def test_only_complete_section_permutations(self):
        self.client.force_login(self.admin)
        extra = Wheel.objects.create(key="winter", name="Winter", style="classic")
        for invalid in (
            {"action": ["reorder", "disable"], "choice": self.keys["room"]},
            {"section": ["free", "free"]},
            {"section": "previews"},
            {"section": "premium"},
            {"before": []},
            {"order": []},
            {"order": self.free[:3]},
            {"before": self.free + ["other"]},
            {"order": ["brush", *self.free[1:]]},
            {"order": [str(extra.pk), *self.free[1:]]},
            {"order": [self.free[1], *self.free[1:]]},
            {"before": ["0" + self.free[0], *self.free[1:]]},
        ):
            with self.subTest(invalid=invalid):
                self.assertEqual(
                    self.client.post(ADMIN, self.post | invalid).status_code, 400
                )
        with self.settings(EXCLUDED_WHEEL_KEYS=("room",)):
            self.assertEqual(self.client.post(ADMIN, self.post).status_code, 400)
        self.assertEqual(Head.objects.get().picker_order, {})
        self.assertEqual(Head.objects.get().hidden_choices, [])

    def test_rollback_after_write(self):
        save = Head.save

        def fail(head, **kwargs):
            save(head, **kwargs)
            raise DatabaseError

        with patch.object(Head, "save", fail), self.assertRaises(DatabaseError):
            reorder_choices("free", self.free, self.moved)
        self.assertEqual(Head.objects.get().picker_order, {})

    def test_current_both_media_and_pinned(self):
        for media in ("application/json", VENDOR):
            with self.subTest(media=media):
                self.check_catalog(media)
                Head.objects.update(picker_order={}, hidden_choices=[])

    def check_catalog(self, media):
        pinned = f"/api/v2/wheels/{Wheel.objects.get(key='minimal').current_id}/"
        before = self.client.get(pinned, HTTP_ACCEPT=media).json()
        count = WheelVersion.objects.count()
        set_availability(int(self.keys["ripple-pools"]), False)
        set_availability(int(self.keys["room"]), False)
        reorder_choices("free", self.free, self.moved)
        reorder_choices("premium", self.premium, self.mixed)
        rows = management_rows(Head.objects.get())
        self.assertEqual([row["id"] for row in rows], self.moved + self.mixed)
        self.assertFalse(rows[4]["enabled"])
        for enabled in (False, True):
            if enabled:
                set_availability(int(self.keys["ripple-pools"]), True)
            with self.assertNumQueries(3):
                result = self.client.get(CURRENT, HTTP_ACCEPT=media).json()
            data = result["data"] if media == VENDOR else result
            prefix = ["ripple-pools"] if enabled else []
            self.assertEqual(data["edition"]["key"], "shino")
            self.assertEqual(data["previews"], [])
            self.assertEqual(
                data["premium_order"],
                prefix + ["lotus", "ink-currents", "minimal", "mountain-fan"],
            )
            self.assertEqual(
                [o["key"] for o in data["alternatives"]],
                [
                    "citrus",
                    *(prefix or ["lotus"]),
                    "shino",
                    "lotus" if prefix else "ink-currents",
                    "cloudy-mountains",
                    *(["ink-currents"] if prefix else []),
                    "minimal",
                    "mountain-fan",
                ],
            )
            for field in ("picker_order", "hidden_choices", "default_wheel_id"):
                self.assertNotIn(field, data)
        with self.assertNumQueries(1):
            self.assertEqual(self.client.get(pinned, HTTP_ACCEPT=media).json(), before)
        self.assertNotIn("premium_order", before.get("data", before))
        self.assertEqual(WheelVersion.objects.count(), count)


class OrderConcurrencyTests(TransactionTestCase):
    def test_competing_edits(self):
        call_command("seed_wheel")
        keys = identifiers()
        free = free_ids(keys)
        premium = premium_ids(keys)
        ready = Barrier(5, timeout=15)

        def compete(args):
            operation, *values = args
            try:
                ready.wait()
                operation(*values)
                return True
            except StaleOrderError:
                return False
            finally:
                connections.close_all()

        moves = [free[::-1], free[1:] + free[:1]]
        edits = [
            (reorder_choices, "free", free, moves[0]),
            (reorder_choices, "free", free, moves[1]),
            (reorder_choices, "premium", premium, premium[::-1]),
            (set_availability, int(keys["ink-currents"]), False),
            (choose_default, int(keys["room"])),
        ]
        with ThreadPoolExecutor(5) as pool:
            result = list(pool.map(compete, edits))
        self.assertCountEqual(result[:2], [True, False])
        self.assertEqual(result[2:], [True] * 3)
        head = Head.objects.get()
        self.assertEqual(head.picker_order["free"], moves[result.index(True)])
        self.assertEqual(head.picker_order["premium"], premium[::-1])
        self.assertEqual(head.hidden_choices, [int(keys["ink-currents"])])
        self.assertEqual(head.default_wheel_id, int(keys["room"]))
