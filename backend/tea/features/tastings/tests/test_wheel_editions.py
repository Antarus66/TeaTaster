"""Enforce wheel selection only for new tasting submissions."""

import hashlib
import json
from uuid import uuid4

from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from tea.features.accounts.models import Identity
from tea.features.collection.models import Tea
from tea.features.sharing.models import ShareLink
from tea.features.wheels.models import CatalogNode, Wheel, WheelFamily, WheelVersion
from tea.features.wheels.services import choose_default, publish_wheel, set_availability
from tea.tests.fixtures import accepted_member, payload

from ..models import ObservationGroup, Pick, Tasting

TASTINGS = "/api/v2/tastings/"


class WheelAdmissionTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command("seed_wheel")
        cls.owner = accepted_member("owner")
        cls.minimal = Wheel.objects.get(key="minimal")
        cls.lemon = CatalogNode.objects.get(seed="lemon")
        cls.sample = Wheel.objects.create(
            key="ink", name="Ink currents", style="brush", premium=True
        )
        WheelFamily.objects.create(
            wheel=cls.sample,
            family=cls.minimal.families.get(aromas=cls.lemon.aroma),
            position=0,
        )
        cls.premium = publish_wheel(cls.sample.pk)

    def setUp(self):
        self.client = APIClient()
        self.body = payload() | {"wheel": self.premium.pk}

    def send(self, body):
        return self.client.post(TASTINGS, body, format="json")

    def test_denies_forged_submissions_even_with_a_manual_grant(self):
        self.assertEqual(self.send(self.body).status_code, 403)
        self.client.force_authenticate(self.owner)
        for enabled in (False, True):
            Identity.objects.update_or_create(
                user=self.owner, defaults={"premium_styles": enabled}
            )
            rejected = self.send(self.body)
            self.assertEqual(rejected.status_code, 400)
            self.assertEqual(rejected["Content-Type"], "application/problem+json")
        self.assertFalse(Tea.objects.exists())
        self.assertFalse(Tasting.objects.exists())

    def historical_tasting(self, wheel):
        # Reproduce a past receipt without granting new access.
        body = self.body | {"wheel": wheel.pk}
        tea = Tea.objects.create(
            owner=self.owner, name="Past", type_id=body["inline"]["type"]
        )
        raw = json.dumps(body, sort_keys=True, separators=(",", ":")).encode()
        tasting = Tasting.objects.create(
            owner=self.owner,
            tea=tea,
            wheel=wheel,
            tracking=True,
            draft_id=body["draft_id"],
            fingerprint=hashlib.sha256(raw).hexdigest(),
            started_at=body["started_at"],
        )
        for group in body["groups"]:
            row = ObservationGroup.objects.create(
                tasting=tasting, key=group["number"], temperature=group["temperature"]
            )
            Pick.objects.create(group=row, node=self.lemon)
        return tasting, body

    def test_unknown_artwork_preserves_private_history_and_exact_replay(self):
        old = WheelVersion.objects.create(
            root=self.minimal.current.root,
            edition=self.minimal.edition | {"artwork_version": 2},
        )
        tasting, body = self.historical_tasting(old)
        self.client.force_authenticate(self.owner)
        saved = self.client.get(f"{TASTINGS}{tasting.pk}/").json()["wheel"]
        self.assertEqual(saved["edition"], old.edition)
        self.assertEqual(saved["root"], old.root)
        self.assertEqual(self.send(body).status_code, 200)
        self.assertEqual(self.send(body | {"draft_id": str(uuid4())}).status_code, 400)
        self.assertEqual(Tasting.objects.count(), 1)

    def test_historical_premium_detail_exact_replay_and_public_boundary(self):
        tasting, body = self.historical_tasting(self.premium)
        choose_default(Wheel.objects.get(key="room").pk)
        detail = f"{TASTINGS}{tasting.pk}/"
        self.client.force_authenticate(accepted_member("other"))
        self.assertEqual(self.client.get(detail).status_code, 404)
        self.client.force_authenticate(self.owner)
        saved = self.client.get(detail).json()["wheel"]
        self.assertEqual(saved["id"], self.premium.pk)
        self.assertEqual(saved["edition"], self.sample.edition)
        self.assertEqual(saved["root"], self.premium.root)
        self.assertNotIn("alternatives", saved)
        self.assertNotIn("premium", saved)
        self.assertEqual(self.send(body).status_code, 200)
        self.assertEqual(self.send(body | {"groups": []}).status_code, 409)
        self.assertEqual(self.send(body | {"draft_id": str(uuid4())}).status_code, 400)
        link = ShareLink.objects.create(tasting=tasting)
        shared = APIClient().get(f"/api/v2/public/tastings/{link.token}/")
        self.assertEqual(shared.status_code, 200)
        self.assertEqual(set(shared.json()["wheel"]), {"revision", "root"})

    def test_citrus_preserves_ownership_strengths_and_anonymous_shape(self):
        self.client.force_authenticate(self.owner)
        wheel = Wheel.objects.get(key="citrus")
        set_availability(wheel.pk, True)
        choose_default(wheel.pk)
        old = wheel.current
        body = self.body | {"wheel": old.pk}
        for seed in ("citrus-family-0", "citrus-group-0-0", "sample-3-17"):
            invalid = CatalogNode.objects.get(seed=seed)
            groups = [{"number": 1, "picks": [str(invalid.pk)]}]
            self.assertEqual(self.send(body | {"groups": groups}).status_code, 400)
        self.assertFalse(Tea.objects.exists())
        self.assertFalse(Tasting.objects.exists())
        body["groups"][1]["intensities"] = {str(self.lemon.pk): 4}
        created = self.send(body)
        self.assertEqual(created.status_code, 201)
        tasting = Tasting.objects.get()
        link = ShareLink.objects.create(tasting=tasting)
        choose_default(Wheel.objects.get(key="shino").pk)
        set_availability(wheel.pk, False)
        CatalogNode.objects.filter(seed="citrus-family-0").update(en="New greens")
        changed = publish_wheel(wheel.pk)
        self.assertNotEqual(changed.root, old.root)
        retried = self.send(body)
        self.assertEqual(retried.status_code, 200)
        self.assertEqual(retried.json(), created.json())
        self.assertEqual(Tasting.objects.count(), 1)
        result = self.client.get(created["Location"]).json()
        self.assertEqual(result["wheel"]["edition"], old.edition)
        self.assertEqual(result["wheel"]["id"], old.pk)
        self.assertEqual(result["wheel"]["root"], old.root)
        self.assertNotIn("intensities", result["groups"][0])
        self.assertEqual(result["groups"][1]["intensities"], {str(self.lemon.pk): 4})
        self.client.force_authenticate(accepted_member("other"))
        self.assertEqual(self.client.get(created["Location"]).status_code, 404)
        public = APIClient().get(f"/api/v2/public/tastings/{link.token}/").json()
        self.assertEqual(public["wheel"], {"revision": 5, "root": old.root})
        self.assertEqual(public["groups"], result["groups"])

    def test_republish_and_change_default_do_not_move_a_saved_wheel(self):
        self.client.force_authenticate(self.owner)
        shino = Wheel.objects.get(key="shino")
        first = shino.current
        body = self.body | {"wheel": first.pk}
        hidden = CatalogNode.objects.get(seed="lime")
        rejected = body | {"groups": [{"number": 1, "picks": [str(hidden.pk)]}]}
        self.assertEqual(self.send(rejected).status_code, 400)
        created = self.send(body)
        self.assertEqual(created.status_code, 201)
        Wheel.objects.filter(pk=shino.pk).update(
            name="Renamed", style="lotus", artwork_version=1
        )
        publish_wheel(shino.pk)
        choose_default(Wheel.objects.get(key="room").pk)
        saved = self.client.get(created["Location"]).json()["wheel"]
        self.assertEqual(saved["id"], first.pk)
        self.assertEqual(saved["edition"], first.edition)
        self.assertEqual(saved["root"], first.root)
        self.assertEqual(self.send(body).status_code, 200)
        self.assertEqual(Tasting.objects.count(), 1)
