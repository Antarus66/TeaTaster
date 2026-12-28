from django.conf import settings
from django.db import models
from django.utils.timezone import now


class TermsReceipt(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    kind = models.CharField(max_length=16, default="terms", editable=False)
    version = models.CharField(max_length=64, editable=False)
    locale = models.CharField(max_length=8, editable=False)
    digest = models.CharField(max_length=64, editable=False)
    accepted_at = models.DateTimeField(default=now, editable=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=("user", "version"), name="terms_once"),
            models.CheckConstraint(condition=models.Q(kind="terms"), name="terms_only"),
        ]

    def __str__(self):
        return "Terms receipt"

    def save(self, *args, **kwargs):
        if not self._state.adding:
            raise ValueError("Receipts cannot be revised")
        return super().save(*args, **kwargs)


class TermsNoticeDismissal(models.Model):
    """A display preference, independent of evidence of acceptance."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    version = models.CharField(max_length=64, editable=False)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=("user", "version"), name="terms_notice_once"
            ),
        ]

    def __str__(self):
        return "Terms notice dismissal"
