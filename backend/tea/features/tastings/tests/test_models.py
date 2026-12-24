import uuid

from django.contrib.auth.models import User
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.utils.timezone import now

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import ObservationGroup, Pick, Tasting
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.seeding import seed


class Constraints(TestCase):
    def test_group_and_pick(self):
        user = User.objects.create_user("test")
        tea = Tea.objects.create(name="Test", owner=user, type=TeaType.objects.first())
        tasting = Tasting.objects.create(
            owner=user,
            tea=tea,
            wheel=seed(),
            draft_id=uuid.uuid4(),
            tracking=True,
            started_at=now(),
        )
        group = ObservationGroup.objects.create(tasting=tasting, key=1)
        for key in (-1, 1, 21):
            with self.assertRaises(IntegrityError), transaction.atomic():
                ObservationGroup.objects.create(tasting=tasting, key=key)
        leaf = CatalogNode.objects.filter(kind="leaf").first()
        pick = Pick.objects.create(group=group, node=leaf)
        self.assertIsNone(pick.intensity)
        for strength in (0, 6):
            with self.assertRaises(IntegrityError), transaction.atomic():
                Pick.objects.filter(pk=pick.pk).update(intensity=strength)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Pick.objects.create(group=group, node=leaf)
