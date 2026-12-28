from concurrent.futures import ThreadPoolExecutor
from threading import Barrier

from django.contrib.auth.models import User
from django.core.exceptions import ValidationError
from django.core.management import call_command
from django.db import connections
from django.test import Client, TestCase, TransactionTestCase

from ..models import Head, Wheel, WheelVersion
from ..services import choose_default, publish_wheel, set_availability

ADMIN = "/admin/tea/wheel/availability/"
CURRENT = "/api/v2/wheels/current/"


class AvailabilityTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.minimal = Wheel.objects.get(key="minimal")
        cls.room = Wheel.objects.get(key="room")
        cls.admin = User.objects.create_superuser("admin")

    def test_only_active_staff_superusers_can_view_and_post(self):
        for name, flags in (
            ("guest", None),
            ("member", {}),
            ("staff", {"is_staff": True}),
            ("super", {"is_superuser": True}),
            ("inactive", {"is_superuser": True, "is_staff": True, "is_active": False}),
        ):
            with self.subTest(role=name):
                client = Client()
                if flags is not None:
                    client.force_login(User.objects.create_user(name, **flags))
                for response in (
                    client.get(ADMIN),
                    client.post(ADMIN, {"action": "disable", "choice": self.room.pk}),
                ):
                    self.assertEqual(response.status_code, 302)
                    self.assertIn("/admin/login/", response.url)
                self.assertEqual(Head.objects.get().hidden_choices, [])

    def test_authorized_form_and_csrf(self):
        client = Client(enforce_csrf_checks=True)
        client.force_login(self.admin)
        self.assertContains(client.get("/admin/tea/wheel/"), ADMIN)
        self.assertContains(client.get(ADMIN), "wheel-rows")
        post = {"choice": self.room.pk, "action": "disable"}
        self.assertEqual(client.post(ADMIN, post).status_code, 403)
        self.assertEqual(Head.objects.get().hidden_choices, [])
        post["csrfmiddlewaretoken"] = client.cookies["csrftoken"].value
        self.assertRedirects(client.post(ADMIN, post), ADMIN)
        self.assertEqual(Head.objects.get().hidden_choices, [self.room.pk])

    def test_hidden_does_not_change_history_or_publication(self):
        self.client.force_login(self.admin)
        original = self.minimal.current_id
        pinned = f"/api/v2/wheels/{original}/"
        before = self.client.get(pinned).json()
        self.assertNotIn("previews", before)
        self.assertEqual(
            self.client.post(
                ADMIN, {"action": "default", "choice": self.room.pk}
            ).status_code,
            302,
        )
        count = WheelVersion.objects.count()
        for _ in range(2):
            set_availability(self.minimal.pk, False)
        self.assertEqual(WheelVersion.objects.count(), count)
        with self.assertRaises(ValidationError):
            choose_default(self.minimal.pk)
        call_command("seed_wheel")
        new = publish_wheel(self.minimal.pk)
        data = self.client.get(CURRENT).json()
        self.assertEqual(data["edition"]["key"], "room")
        self.assertEqual(
            [x["key"] for x in data["alternatives"]], ["room", "lotus", "shino"]
        )
        self.assertEqual(self.client.get(pinned).json(), before)
        set_availability(self.minimal.pk, True)
        options = self.client.get(CURRENT).json()["alternatives"]
        self.assertIn(new.pk, [x["id"] for x in options])

    def test_samples_and_rejections(self):
        self.client.force_login(self.admin)
        for action, choice in (
            ("disable", self.minimal.pk),
            ("default", "brush"),
            ("enable", 999999),
            ("disable", "not-a-wheel"),
            ("publish", self.room.pk),
        ):
            response = self.client.post(ADMIN, {"choice": choice, "action": action})
            self.assertEqual(response.status_code, 400)
            self.assertEqual(Head.objects.get().hidden_choices, [])
        for key in ["brush", "folds", "ripple"]:
            self.assertRedirects(
                self.client.post(ADMIN, {"choice": key, "action": "disable"}), ADMIN
            )
        self.assertEqual(self.client.get(CURRENT).json()["previews"], [])
        set_availability("folds", True)
        data = self.client.get(CURRENT).json()
        self.assertEqual(data["previews"], ["folds"])
        self.assertEqual(len(data["alternatives"]), 4)


class AvailabilityConcurrencyTests(TransactionTestCase):
    def test_first_valid_change_protects_the_default(self):
        call_command("seed_wheel")
        pk = Wheel.objects.get(key="room").pk
        ready = Barrier(2, timeout=10)

        def compete(disable):
            try:
                ready.wait()
                if disable:
                    set_availability(pk, False)
                else:
                    choose_default(pk)
                return True
            except ValidationError:
                return False
            finally:
                connections.close_all()

        with ThreadPoolExecutor(2) as pool:
            self.assertCountEqual(pool.map(compete, [True, False]), [True, False])
        head = Head.objects.get()
        self.assertNotIn(head.default_wheel_id, head.hidden_choices)
        self.assertEqual(self.client.get(CURRENT).status_code, 200)
