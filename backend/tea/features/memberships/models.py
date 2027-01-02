import uuid

from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import F, Q

SUPPORTED_BENEFITS = frozenset({"premium_wheels"})


def validate_benefits(value):
    if (
        not isinstance(value, list)
        or any(not isinstance(item, str) for item in value)
        or len(value) != len(set(value))
        or set(value) - SUPPORTED_BENEFITS
    ):
        raise ValidationError("Choose supported benefits once each.")


class PlanQuerySet(models.QuerySet):
    def update(self, **kwargs):
        if "key" in kwargs:
            raise ValidationError("A plan key cannot change.")
        if "benefits" in kwargs:
            validate_benefits(kwargs["benefits"])
        if kwargs.get("is_active") is False and self.filter(key="free").exists():
            raise ValidationError("The free plan must remain active.")
        return super().update(**kwargs)

    def delete(self):
        if self.filter(key="free").exists():
            raise ValidationError("The free plan cannot be deleted.")
        return super().delete()

    def bulk_create(self, objs, **kwargs):
        if kwargs.get("update_conflicts"):
            raise ValidationError("Plan upserts are not supported.")
        for obj in objs:
            obj.full_clean()
        return super().bulk_create(objs, **kwargs)


class SubscriptionPlan(models.Model):
    key = models.SlugField(unique=True)
    name = models.CharField(max_length=100)
    priority = models.PositiveIntegerField(unique=True)
    benefits = models.JSONField(
        default=list, blank=True, validators=[validate_benefits]
    )
    is_active = models.BooleanField(default=True)
    objects = PlanQuerySet.as_manager()

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=~Q(key="free") | Q(is_active=True),
                name="membership_free_active",
            )
        ]

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        self.full_clean()
        return super().save(*args, **kwargs)

    def delete(self, *args, **kwargs):
        if self.key == "free":
            raise ValidationError("The free plan cannot be deleted.")
        return super().delete(*args, **kwargs)

    def clean(self):
        super().clean()
        validate_benefits(self.benefits)
        if self.key == "free" and not self.is_active:
            raise ValidationError("The free plan must remain active.")
        if (
            self.pk
            and SubscriptionPlan.objects.filter(pk=self.pk)
            .exclude(key=self.key)
            .exists()
        ):
            raise ValidationError("A plan key cannot change.")


class MembershipGrant(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    identity = models.ForeignKey(
        "tea.Identity", on_delete=models.CASCADE, related_name="membership_grants"
    )
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.PROTECT)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(null=True, blank=True)
    revoked_at = models.DateTimeField(null=True, blank=True)
    granted_by = models.ForeignKey(
        "tea.Identity",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="issued_memberships",
    )
    revoked_by = models.ForeignKey(
        "tea.Identity",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="revoked_memberships",
    )
    reason = models.TextField(blank=True)
    operation_id = models.UUIDField(null=True, unique=True)
    request_hash = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    version = models.PositiveIntegerField(default=1)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=Q(ends_at__isnull=True) | Q(ends_at__gt=F("starts_at")),
                name="membership_grant_valid_interval",
            )
        ]

    def __str__(self):
        return f"Membership grant ({self.pk})"


class MembershipInvitation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField()
    plan = models.ForeignKey(SubscriptionPlan, on_delete=models.PROTECT)
    duration_months = models.PositiveIntegerField(null=True, blank=True)
    token_hash = models.CharField(max_length=64, unique=True)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)
    grant = models.OneToOneField(
        MembershipGrant,
        null=True,
        blank=True,
        on_delete=models.CASCADE,
        related_name="invitation",
    )
    created_by = models.ForeignKey(
        "tea.Identity",
        null=True,
        on_delete=models.SET_NULL,
        related_name="membership_invitations",
    )
    operation_id = models.UUIDField(null=True, unique=True)
    request_hash = models.CharField(max_length=64, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=Q(duration_months__isnull=True) | Q(duration_months__gt=0),
                name="membership_invitation_positive_duration",
            )
        ]

    def __str__(self):
        return f"Membership invitation ({self.pk})"


class InvitationProof(models.Model):
    invitation = models.OneToOneField(
        MembershipInvitation, on_delete=models.CASCADE, related_name="proof"
    )
    identity = models.ForeignKey("tea.Identity", on_delete=models.CASCADE)
    session_hash = models.CharField(max_length=64)
    code_hash = models.CharField(max_length=64)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    sent_at = models.DateTimeField()
    sent_count = models.PositiveSmallIntegerField(default=1)
    sent_window = models.DateTimeField()

    def __str__(self):
        return f"Invitation proof ({self.pk})"
