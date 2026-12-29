from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tea", "0024_merge_citrus_mountains")]

    operations = [
        migrations.AddField(
            model_name="head",
            name="picker_order",
            field=models.JSONField(default=dict, editable=False),
        ),
    ]
