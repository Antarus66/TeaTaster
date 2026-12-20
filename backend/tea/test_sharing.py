from concurrent.futures import ThreadPoolExecutor
from django.contrib.auth.models import User
from django.db import connections
from django.test import TransactionTestCase
from rest_framework.test import APIClient
from .models import ShareLink
from .test_tastings import payload,url


class Sharing(TransactionTestCase):
    def setUp(self):
        self.owner=User.objects.create_user("test")
        self.client=APIClient()
        self.client.force_authenticate(self.owner)
        self.id=self.client.post(url,payload(),format="json").json()["id"]
        self.path=f"{url}{self.id}/"

    def test_issue(self):
        path=self.path+"share/"
        self.client.force_authenticate(User.objects.create_user("other"))
        self.assertEqual(self.client.post(path).status_code,404)
        self.assertFalse(ShareLink.objects.exists())
        def issue(_):
            try:
                client=APIClient()
                client.force_authenticate(self.owner)
                return client.post(path).json()["path"]
            finally:
                connections.close_all()
        with ThreadPoolExecutor(2) as pool:
            links=list(pool.map(issue,range(2)))
        self.assertEqual(links,[issue(None)]*2)
        self.assertEqual(ShareLink.objects.count(),1)
