import uuid

from django.conf import settings
from django.db import models


class Identity(models.Model):
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    premium_styles = models.BooleanField(default=False, db_default=False)

    def __str__(self):
        return f"Identity object ({self.pk})"
