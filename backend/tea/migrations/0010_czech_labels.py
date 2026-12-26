import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tea", "0009_share_privacy")]
    operations = [
        migrations.AddField(
            model_name="catalognode",
            name="cs",
            field=models.CharField(max_length=100, null=True),
        ),
        migrations.CreateModel(
            name="WheelCzechLabels",
            fields=[
                (
                    "version",
                    models.OneToOneField(
                        on_delete=django.db.models.deletion.PROTECT,
                        primary_key=True,
                        related_name="czech",
                        serialize=False,
                        to="tea.wheelversion",
                    ),
                ),
                ("source", models.CharField(max_length=64)),
                ("labels", models.JSONField()),
                ("reviewer", models.CharField(max_length=150)),
                ("decision", models.TextField()),
            ],
        ),
        migrations.RunSQL(
            "CREATE TRIGGER protect_czech BEFORE UPDATE OR DELETE ON "
            "tea_wheelczechlabels FOR EACH ROW EXECUTE FUNCTION immutable_wheel()",
            "DROP TRIGGER protect_czech ON tea_wheelczechlabels",
        ),
    ]
