"""Join the two independent catalog histories before offering both."""

from django.db import migrations, models
from django.db.migrations.exceptions import IrreversibleError


def protect_publications(apps, schema_editor):
    versions = apps.get_model("tea", "WheelVersion").objects
    if (
        versions.using(schema_editor.connection.alias)
        .filter(edition__key="citrus")
        .exists()
    ):
        raise IrreversibleError(
            "0024_merge_citrus_mountains protects both catalog histories "
            "after Citrus publication. Hide the wheel to withdraw the offer."
        )


class Migration(migrations.Migration):
    dependencies = [
        ("tea", "0022_merge_shino_mountains"),
        ("tea", "0023_citrus_shino"),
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
                    ("cloudy-mountains", "cloudy-mountains"),
                    ("citrus", "citrus"),
                    ("brush", "brush"),
                    ("ripple", "ripple"),
                    ("folds", "folds"),
                ],
                max_length=20,
            ),
        ),
        # Check before undoing any change, including the joined style list.
        migrations.RunPython(migrations.RunPython.noop, protect_publications),
    ]
