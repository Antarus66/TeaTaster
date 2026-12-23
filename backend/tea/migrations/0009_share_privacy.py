import uuid

from django.db import migrations, models


def reset_grants(apps, schema_editor):
    links = apps.get_model("tea", "ShareLink").objects.using(schema_editor.connection.alias)
    links.filter(tasting__deleted_at__isnull=False).delete()


class Migration(migrations.Migration):
    dependencies = [("tea", "0008_pick_intensity")]
    operations = [
        migrations.AddField(
            model_name="sharelink", name="include_notes",
            field=models.BooleanField(default=False),
        ),
        migrations.AddField(
            model_name="tasting", name="share_revision",
            field=models.UUIDField(default=uuid.uuid4, editable=False),
        ),
        migrations.RunPython(reset_grants, migrations.RunPython.noop),
    ]
