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
        cls.shino = Wheel.objects.get(key="shino")
        cls.minimal = Wheel.objects.get(key="minimal")
        cls.room = Wheel.objects.get(key="room")
        cls.mountains = Wheel.objects.get(key="cloudy-mountains")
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
                    client.post(
                        ADMIN, {"action": "default", "choice": self.mountains.pk}
                    ),
                ):
                    self.assertEqual(response.status_code, 302)
                    self.assertIn("/admin/login/", response.url)
                self.assertEqual(Head.objects.get().hidden_choices, [])
                self.assertEqual(Head.objects.get().default_wheel, self.shino)

    def test_authorized_form_and_csrf(self):
        client = Client(enforce_csrf_checks=True)
        client.force_login(self.admin)
        self.assertContains(client.get("/admin/tea/wheel/"), ADMIN)
        page = client.get(ADMIN)
        self.assertContains(page, "wheel-rows")
        cup = next(row for row in page.context["rows"] if row.get("key") == "minimal")
        self.assertEqual((cup["name"], cup["artwork_version"]), ("Glazed Cup", 2))
        row = next(
            r for r in page.context["rows"] if r.get("key") == "cloudy-mountains"
        )
        self.assertEqual(
            row,
            {
                "id": str(self.mountains.pk),
                "key": "cloudy-mountains",
                "style": "cloudy-mountains",
                "name": "Cloudy Mountains",
                "publication": self.mountains.current_id,
                "composition": "TeaWheel",
                "premium": False,
                "artwork_version": 1,
                "enabled": True,
                "primary": False,
            },
        )
        action = {"choice": self.mountains.pk, "action": "default"}
        self.assertEqual(client.post(ADMIN, action).status_code, 403)
        self.assertEqual(Head.objects.get().default_wheel, self.shino)
        action["csrfmiddlewaretoken"] = client.cookies["csrftoken"].value
        self.assertRedirects(client.post(ADMIN, action), ADMIN)
        self.assertEqual(Head.objects.get().default_wheel, self.mountains)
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
            [x["key"] for x in data["alternatives"]],
            [
                "shino",
                "room",
                "lotus",
                "cloudy-mountains",
                "citrus",
                "ink-currents",
                "ripple-pools",
                "mountain-fan",
            ],
        )
        self.assertEqual(self.client.get(pinned).json(), before)
        set_availability(self.minimal.pk, True)
        options = self.client.get(CURRENT).json()["alternatives"]
        self.assertIn(new.pk, [x["id"] for x in options])

    def test_original_label_is_corrected_without_rewriting_history(self):
        original = dict(key="room", name="T room", style="classic", artwork_version=1)
        version = WheelVersion.objects.create(
            revision=self.room.current.revision,
            root=self.room.current.root,
            edition=original,
        )
        Wheel.objects.filter(pk=self.room.pk).update(name="T room", current=version)
        Head.objects.filter(pk=1).update(current=version)
        count = WheelVersion.objects.count()
        for _ in range(2):
            call_command("seed_wheel")
        self.room.refresh_from_db()
        version.refresh_from_db()
        self.assertEqual(self.room.name, "Tea Room")
        self.assertEqual(self.room.current_id, version.pk)
        self.assertEqual(version.edition, original)
        self.assertEqual(WheelVersion.objects.count(), count)
        data = self.client.get(CURRENT).json()
        names = {row["key"]: row["name"] for row in data["alternatives"]}
        self.assertEqual(names["room"], "Tea Room")
        self.assertEqual(
            set(names),
            {
                "room",
                "minimal",
                "lotus",
                "shino",
                "cloudy-mountains",
                "citrus",
                "ink-currents",
                "ripple-pools",
                "mountain-fan",
            },
        )
        saved = self.client.get(f"/api/v2/wheels/{version.pk}/").json()
        self.assertEqual(saved["edition"], dict(original, name="Tea Room"))

    def test_glazed_cup_names_both_stock_versions_and_preserves_custom_names(self):
        cup = self.minimal.current
        prior = WheelVersion.objects.get(edition__key="minimal", revision=1)
        self.assertEqual(prior.display_edition["name"], "Glazed Cup")
        self.assertEqual(cup.edition["name"], "Glazed Cup")
        older = dict(
            key="minimal", name="Minimalist", style="minimalist", artwork_version=2
        )
        stored = WheelVersion.objects.create(
            revision=cup.revision, root=cup.root, edition=older
        )
        Wheel.objects.filter(pk=self.minimal.pk).update(
            name="Minimalist", current=stored
        )
        call_command("seed_wheel")
        self.minimal.refresh_from_db()
        self.assertEqual(self.minimal.name, "Glazed Cup")
        self.assertEqual(self.minimal.current.edition, older)
        data = self.client.get(CURRENT).json()
        option = next(row for row in data["alternatives"] if row["key"] == "minimal")
        self.assertEqual(option["name"], "Glazed Cup")
        self.assertEqual(option["id"], stored.pk)
        custom = WheelVersion(edition=dict(older, name="Winter"))
        self.assertEqual(custom.display_edition["name"], "Winter")

    def test_production_excludes_room_even_if_locally_enabled(self):
        self.client.force_login(self.admin)
        choose_default(self.room.pk)
        previous = self.room.current_id
        with self.settings(EXCLUDED_WHEEL_KEYS=("room",)):
            call_command("seed_wheel")
            data = self.client.get(CURRENT).json()
            self.assertEqual(data["edition"]["key"], "shino")
            self.assertEqual(
                [o["key"] for o in data["alternatives"]],
                [
                    "shino",
                    "minimal",
                    "lotus",
                    "cloudy-mountains",
                    "citrus",
                    "ink-currents",
                    "ripple-pools",
                    "mountain-fan",
                ],
            )
            for action in ("enable", "default"):
                response = self.client.post(
                    ADMIN, {"choice": self.room.pk, "action": action}
                )
                self.assertEqual(response.status_code, 400)
            pinned = self.client.get(f"/api/v2/wheels/{previous}/").json()
            self.assertEqual(pinned["edition"]["name"], "Tea Room")
            self.assertEqual(pinned["id"], previous)
        self.assertEqual(Head.objects.get().hidden_choices, [])

    def test_samples_and_rejections(self):
        self.client.force_login(self.admin)
        for action, choice in (
            ("disable", Head.objects.get().default_wheel_id),
            ("default", self.minimal.pk),
            ("default", "brush"),
            ("enable", 999999),
            ("disable", "not-a-wheel"),
            ("publish", self.room.pk),
        ):
            response = self.client.post(ADMIN, {"choice": choice, "action": action})
            self.assertEqual(response.status_code, 400)
            self.assertEqual(Head.objects.get().hidden_choices, [])
        for old in ("brush", "folds", "ripple"):
            self.assertEqual(
                self.client.post(
                    ADMIN, {"action": "disable", "choice": old}
                ).status_code,
                400,
            )
        for key in Wheel.objects.filter(
            style__in=["brush", "ripple", "folds"]
        ).values_list("pk", flat=True):
            self.assertRedirects(
                self.client.post(ADMIN, {"choice": key, "action": "disable"}), ADMIN
            )
        self.assertEqual(self.client.get(CURRENT).json()["previews"], [])
        set_availability(Wheel.objects.get(key="mountain-fan").pk, True)
        data = self.client.get(CURRENT).json()
        self.assertEqual(data["previews"], [])
        self.assertEqual(data["alternatives"][-1]["key"], "mountain-fan")
        self.assertEqual(len(data["alternatives"]), 7)


class AvailabilityConcurrencyTests(TransactionTestCase):
    def test_first_valid_change_protects_the_default(self):
        call_command("seed_wheel")
        self.compete_for_default("room")
        choose_default(Wheel.objects.get(key="shino").pk)
        self.compete_for_default("cloudy-mountains")

    def compete_for_default(self, key):
        pk = Wheel.objects.get(key=key).pk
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
