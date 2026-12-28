"""Allow the independent Citrus edition in the catalog editor."""

from django.db import migrations, models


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
    ]
