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
