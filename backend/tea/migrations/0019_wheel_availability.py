from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tea", "0018_wheel_catalog")]

    operations = [
        migrations.AddField(
            model_name="head",
            name="hidden_choices",
            field=models.JSONField(default=list, editable=False),
        ),
    ]
