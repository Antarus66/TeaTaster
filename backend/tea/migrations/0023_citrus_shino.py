"""Keep both independent editions available after joining the catalogs."""

from django.db import migrations, models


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
    ]
