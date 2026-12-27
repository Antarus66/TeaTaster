from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tea", "0014_lifecycle_version")]
    operations = [
        migrations.AddField(
            model_name="identity",
            name="premium_styles",
            field=models.BooleanField(default=False, db_default=False),
        )
    ]
