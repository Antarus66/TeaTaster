"""Keep both editions after joining the catalogs."""

from importlib import import_module

from django.db import migrations, models

protect_published_citrus = import_module(
    "tea.migrations.0022_citrus"
).protect_published_citrus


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
