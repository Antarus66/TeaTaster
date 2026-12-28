"""Retain both free styles regardless of which branch applied first."""

from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("tea", "0021_cloudy_mountains"),
        ("tea", "0021_merge_shino_terms"),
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
                    ("brush", "brush"),
                    ("ripple", "ripple"),
                    ("folds", "folds"),
                ],
                max_length=20,
            ),
        ),
    ]
