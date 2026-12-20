from django.test import TestCase
from django.contrib.auth.models import User
from django.db.models import ProtectedError
from django.core.exceptions import ValidationError
from .models import Tea,TeaType


class TeaTests(TestCase):
    def setUp(self):
        self.member=User.objects.create_user("user")
        self.client.force_login(self.member)
        self.kind=TeaType.objects.first()

    def test_requirements(self):
        self.assertRaises(ValidationError,Tea(owner=self.member).full_clean)
        tea=Tea.objects.create(owner=self.member,type=self.kind,name="Jasmine")
        tea.full_clean()
        self.assertIsNone(tea.year)
        self.assertRaises(ProtectedError,self.kind.delete)
        path="/admin/tea/teatype/add/"
        self.client.post(path,{"name":"Other"})
        self.assertFalse(TeaType.objects.filter(name="Other").exists())
        self.client.force_login(User.objects.create_superuser("admin"))
        self.client.post(path,{"name":"Other"})
        self.assertTrue(TeaType.objects.filter(name="Other").exists())
