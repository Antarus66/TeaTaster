from django.contrib import messages
from django.contrib.auth.models import User
from django.contrib.messages.storage import default_storage
from django.contrib.sessions.models import Session
from django.http import HttpResponse
from django.test import RequestFactory, TestCase


class MessageStorageTests(TestCase):
    def test_server_notice_disappears_with_the_session(self):
        self.client.force_login(User.objects.create_user("notice-owner"))
        request = RequestFactory().get("/")
        request.session = self.client.session
        storage = default_storage(request)
        storage.add(messages.INFO, "Registration notice")
        response = HttpResponse()
        storage.update(response)
        request.session.save()

        self.assertNotIn("messages", response.cookies)
        self.assertIn("_messages", self.client.session)
        session_key = request.session.session_key
        result = self.client.delete("/api/v2/session/")
        self.assertEqual(result.status_code, 204)
        self.assertNotIn("messages", result.cookies)
        self.assertFalse(Session.objects.filter(session_key=session_key).exists())
        self.assertNotIn("_messages", self.client.session)
