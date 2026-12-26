from django.db import migrations


def provision_identities(apps, schema_editor):
    alias = schema_editor.connection.alias
    users = apps.get_model("auth", "User").objects.using(alias)
    identities = apps.get_model("tea", "Identity")
    existing = identities.objects.using(alias)
    missing = users.exclude(pk__in=existing.values("user_id")).values_list("pk", flat=True)
    for user_id in missing.iterator():
        existing.get_or_create(user_id=user_id)


class Migration(migrations.Migration):
    dependencies = [("tea", "0012_api_receipts")]
    operations = [migrations.RunPython(provision_identities, migrations.RunPython.noop)]
