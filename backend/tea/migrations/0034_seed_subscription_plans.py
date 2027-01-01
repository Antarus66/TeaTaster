from django.db import migrations
from django.utils import timezone


def seed(apps, schema_editor):
    plan_model = apps.get_model("tea", "SubscriptionPlan")
    identity_model = apps.get_model("tea", "Identity")
    grant_model = apps.get_model("tea", "MembershipGrant")
    for key, name, priority, benefits in (
        ("free", "Free", 0, []),
        ("lover", "Tea Lover", 10, ["premium_wheels"]),
        ("master", "Tea Master", 20, ["premium_wheels"]),
    ):
        plan_model.objects.create(
            key=key, name=name, priority=priority, benefits=benefits, is_active=True
        )
    lover = plan_model.objects.get(key="lover")
    starts_at = timezone.now()
    grant_model.objects.bulk_create([
        grant_model(identity_id=identity_id, plan=lover, starts_at=starts_at)
        for identity_id in identity_model.objects.filter(premium_styles=True)
        .values_list("pk", flat=True).iterator()
    ])


def reverse(apps, schema_editor):
    raise RuntimeError("Membership history requires a forward recovery.")


class Migration(migrations.Migration):
    dependencies = [("tea", "0033_subscriptionplan_membershipgrant_and_more")]
    operations = [migrations.RunPython(seed, reverse)]
