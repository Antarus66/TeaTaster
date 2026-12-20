import uuid
from django.test import TestCase
from django.contrib.auth.models import User
from django.db import IntegrityError,transaction
from django.utils.timezone import now
from .models import Tasting,ObservationGroup,Pick,Tea,TeaType,CatalogNode
from .catalog import seed,publish


class Constraints(TestCase):
    def test_group_and_pick(self):
        user=User.objects.create_user("test")
        tea=Tea.objects.create(name="Test",owner=user,type=TeaType.objects.first())
        tasting=Tasting.objects.create(owner=user,tea=tea,wheel=seed(),draft_id=uuid.uuid4(),tracking=True,started_at=now())
        group=ObservationGroup.objects.create(tasting=tasting,key=1)
        for key in (-1,1,21):
            with self.assertRaises(IntegrityError),transaction.atomic():
                ObservationGroup.objects.create(tasting=tasting,key=key)
        leaf=CatalogNode.objects.filter(kind="leaf").first()
        Pick.objects.create(group=group,node=leaf)
        with self.assertRaises(IntegrityError),transaction.atomic():
            Pick.objects.create(group=group,node=leaf)

from .tastings import Submission


def payload():
    version=seed()
    leaf=CatalogNode.objects.get(seed="lemon")
    return dict(draft_id=str(uuid.uuid4()),started_at=now().isoformat(),wheel=version.pk,
        inline={"name":"Tea","type":TeaType.objects.first().pk},tracking=True,
        groups=[{"number":i,"picks":[str(leaf.id)],"temperature":82} for i in (1,5)])


class Validation(TestCase):
    def test_strict(self):
        data=payload()
        leaf=CatalogNode.objects.get(seed="lemon")
        leaf.retired=True
        publish(leaf,data["wheel"])
        self.assertTrue(Submission(data=data).is_valid())
        group=data["groups"][0]
        for bad in [{"rating":0},{"rating":6},{"rating":2.5},{"tea":4},{"groups":[]},{"tracking":False},
                    {"groups":[group,group]},{"groups":[{"picks":group["picks"]}]}]+[
                        {"groups":[{**group,**item}]} for item in [
                        {"number":21},{"number":0},{"picks":[]},{"weight":-1},{"session":1},
                        {"picks":[str(leaf.parent_id)]},{"picks":[str(uuid.uuid4())]}]]:
            self.assertFalse(Submission(data={**data,**bad}).is_valid(),bad)
