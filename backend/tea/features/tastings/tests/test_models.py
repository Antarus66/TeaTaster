import uuid

from django.contrib.auth.models import User
from django.db import IntegrityError, transaction
from django.test import TestCase
from django.utils.timezone import now

from tea.features.collection.models import Tea, TeaType
from tea.features.tastings.models import ObservationGroup, Pick, PurgedReceipt, Tasting
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.seeding import seed


class Constraints(TestCase):
    def test_purged_receipts_are_minimal_unique_and_erased_with_the_owner(self):
        owner = User.objects.create_user("test")
        other = User.objects.create_user("other")
        values = {"draft_id": uuid.uuid4(), "fingerprint": "a" * 64, "tasting_id": 42}
        PurgedReceipt.objects.create(owner=owner, **values)
        with self.assertRaises(IntegrityError), transaction.atomic():
            PurgedReceipt.objects.create(owner=owner, **values)
        PurgedReceipt.objects.create(owner=other, **values)
        owner.delete()
        self.assertEqual(PurgedReceipt.objects.get().owner, other)
        self.assertEqual(
            set(PurgedReceipt.objects.values().get()), {"owner_id", "id", *values}
        )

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
        pick = Pick.objects.create(group=group, node_id=leaf.pk)
        self.assertIsNone(pick.intensity)
        category = CatalogNode.objects.filter(kind="category").first()
        from django.db import connection

        for invalid in (category.pk, uuid.uuid4()):
            with self.assertRaises(IntegrityError), transaction.atomic():
                Pick.objects.create(group=group, node_id=invalid)
                with connection.cursor() as cursor:
                    cursor.execute("SET CONSTRAINTS pick_descriptor IMMEDIATE")
        for strength in (0, 6):
            with self.assertRaises(IntegrityError), transaction.atomic():
                Pick.objects.filter(pk=pick.pk).update(intensity=strength)
        with self.assertRaises(IntegrityError), transaction.atomic():
            Pick.objects.create(group=group, node_id=leaf.pk)
