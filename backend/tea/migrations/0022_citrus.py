"""Allow the independent Citrus edition in the catalog editor."""

from django.db import migrations, models
from django.db.migrations.exceptions import IrreversibleError


def protect_published_citrus(apps, schema_editor):
    # Crossing 0019 would drop the hidden choices of live catalogs.
    alias = schema_editor.connection.alias
    versions = apps.get_model("tea", "WheelVersion").objects.using(alias)
    if versions.filter(edition__key="citrus").exists():
        raise IrreversibleError(
            "0022_citrus protects published editions and visibility. "
            "Hide Citrus and retain the current database for code rollback."
        )


class Migration(migrations.Migration):
    dependencies = [("tea", "0020_termsnoticedismissal")]

    operations = [
        migrations.AlterField(
            model_name="wheel",
            name="style",
            field=models.CharField(
                choices=[
                    ("minimalist", "minimalist"),
                    ("classic", "classic"),
                    ("lotus", "lotus"),
                    ("citrus", "citrus"),
                    ("brush", "brush"),
                    ("ripple", "ripple"),
                    ("folds", "folds"),
                ],
                max_length=20,
            ),
        ),
        migrations.RunPython(migrations.RunPython.noop, protect_published_citrus),
    ]
