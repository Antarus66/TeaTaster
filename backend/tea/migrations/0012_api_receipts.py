from django.conf import settings
from django.contrib.postgres.functions import RandomUUID
from django.db import migrations, models


def version_existing_trash(apps, schema_editor):
    tastings = apps.get_model("tea", "Tasting").objects.using(
        schema_editor.connection.alias
    )
    tastings.filter(deleted_at__isnull=False).update(entry_version=RandomUUID())


class Migration(migrations.Migration):
    dependencies = [
        ("tea", "0011_wheel_translations"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]
    operations = [
        migrations.AddField(
            model_name="tasting",
            name="entry_version",
            field=models.UUIDField(editable=False, null=True),
        ),
        migrations.RunPython(version_existing_trash, migrations.RunPython.noop),
        migrations.CreateModel(
            name="PurgedReceipt",
            fields=[
                (
                    "id",
                    models.BigAutoField(
                        auto_created=True,
                        primary_key=True,
                        serialize=False,
                        verbose_name="ID",
                    ),
                ),
                ("draft_id", models.UUIDField()),
                ("tasting_id", models.BigIntegerField()),
                ("fingerprint", models.CharField(max_length=64)),
                (
                    "owner",
                    models.ForeignKey(
                        on_delete=models.CASCADE, to=settings.AUTH_USER_MODEL
                    ),
                ),
            ],
            options={
                "constraints": [
                    models.UniqueConstraint(
                        fields=["owner", "draft_id"], name="one_purged_receipt"
                    )
                ]
            },
        ),
    ]
