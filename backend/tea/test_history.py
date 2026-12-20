from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from .test_tastings import payload,url
from .models import Tasting


class TimelineTests(TestCase):
    def setUp(self):
        self.client=APIClient()
        self.user=User.objects.create_user("test")
        self.client.force_authenticate(self.user)

    def test_pagination(self):
        data=payload()
        for i in range(21):
            data["draft_id"]=str(__import__("uuid").uuid4())
            self.client.post(url,data,format="json")
        first=self.client.get(url).json()
        self.assertEqual(len(first["results"]),20)
        self.assertEqual(first["results"][0]["id"],Tasting.objects.last().id)
        self.assertEqual(self.client.get(url,{"page":2}).json()["results"][0]["id"],Tasting.objects.first().id)
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.get(url).json()["total"],0)

    def test_retired_and_local_date(self):
        from .catalog import publish
        from .models import CatalogNode
        data=payload()
        data.update(rating=4,started_at="2026-03-29T21:59:59Z")
        data["inline"]["producer"]="Farm"
        self.client.post(url,data,format="json")
        leaf=CatalogNode.objects.get(seed="lemon")
        leaf.retired=True
        publish(leaf,data["wheel"])
        filters=dict(name="TEA",producer="fa",type=data["inline"]["type"],rating=4,aroma=str(leaf.pk),
                     start="2026-03-29",end="2026-03-29",zone="Europe/Prague")
        result=self.client.get(url,filters).json()
        self.assertEqual(result["total"],1)
        self.assertEqual(result["aromas"][0]["en"],"Lemon")
        self.assertEqual(self.client.get(url,{**filters,"rating":2}).json()["total"],0)
        Tasting.objects.update(started_at="2026-03-29T22:00:00Z")
        self.assertEqual(self.client.get(url,filters).json()["total"],0)
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.get(url).json()["aromas"],[])
