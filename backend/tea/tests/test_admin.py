from django.contrib.auth.models import User
from django.test import TestCase


class PaperBackgroundTests(TestCase):
    def test_login_and_authenticated_admin_share_the_application_tile(self):
        self.assertContains(self.client.get("/admin/login/"), "/paper-fibre.png")
        self.client.force_login(User.objects.create_superuser(username="review-admin"))
        self.assertContains(self.client.get("/admin/"), "/paper-fibre.png")
