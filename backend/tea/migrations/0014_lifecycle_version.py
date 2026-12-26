from django.contrib.postgres.functions import RandomUUID
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tea", "0013_backfill_identities")]
    operations = [
        # PostgreSQL evaluates this volatile default once per row.
        migrations.AddField(
            model_name="tasting",
            name="lifecycle_version",
            field=models.UUIDField(db_default=RandomUUID(), editable=False),
        )
    ]
