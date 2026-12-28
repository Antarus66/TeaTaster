"""Keep both editions after joining the catalogs."""

from django.db import migrations, models
from django.db.migrations.exceptions import IrreversibleError


def protect_published_citrus(apps, schema_editor):
    versions = apps.get_model("tea", "WheelVersion").objects
    if (
        versions.using(schema_editor.connection.alias)
        .filter(edition__key="citrus")
        .exists()
    ):
        raise IrreversibleError(
            "0023_citrus_shino protects both catalog histories after "
            "Citrus publication. Hide the wheel to withdraw the offer."
        )


class Migration(migrations.Migration):
    dependencies = [
        ("tea", "0021_merge_shino_terms"),
        ("tea", "0022_citrus"),
    ]
    operations = [
        migrations.AlterField(
            model_name="wheel",
            name="style",
            field=models.CharField(
                choices=[
                    ("minimalist", "minimalist"),
                    ("classic", "classic"),
                    ("lotus", "lotus"),
                    ("shino", "shino"),
                    ("citrus", "citrus"),
                    ("brush", "brush"),
                    ("ripple", "ripple"),
                    ("folds", "folds"),
                ],
                max_length=20,
            ),
        ),
        # Protect both branches before reversing the merge.
        migrations.RunPython(migrations.RunPython.noop, protect_published_citrus),
    ]
