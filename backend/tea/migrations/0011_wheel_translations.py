from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [("tea", "0010_czech_labels")]
    operations = [
        migrations.RenameModel("WheelCzechLabels", "WheelTranslation"),
        migrations.AddField(
            model_name="wheeltranslation",
            name="language",
            field=models.CharField(default="cs", max_length=16),
            preserve_default=False,
        ),
        migrations.AlterField(
            model_name="wheeltranslation",
            name="version",
            field=models.ForeignKey(
                on_delete=models.PROTECT,
                related_name="translations",
                to="tea.wheelversion",
            ),
        ),
        migrations.AddField(
            model_name="wheeltranslation",
            name="id",
            field=models.BigAutoField(
                auto_created=True, primary_key=True, serialize=False, verbose_name="ID"
            ),
        ),
        migrations.AddConstraint(
            model_name="wheeltranslation",
            constraint=models.UniqueConstraint(
                fields=["version", "language"], name="one_wheel_translation"
            ),
        ),
    ]
