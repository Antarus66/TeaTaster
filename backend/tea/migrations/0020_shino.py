from django.db import migrations, models


def add_shino(apps, schema_editor):
    from tea.features.wheels.seeding import seed_shino

    seed_shino(apps)


class Migration(migrations.Migration):
    dependencies = [("tea", "0019_wheel_availability")]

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
                    ("brush", "brush"),
                    ("ripple", "ripple"),
                    ("folds", "folds"),
                ],
                max_length=20,
            ),
        ),
        migrations.RunPython(add_shino, migrations.RunPython.noop),
    ]
