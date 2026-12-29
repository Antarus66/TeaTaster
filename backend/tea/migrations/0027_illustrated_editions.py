from django.db import migrations
from django.db.migrations.exceptions import IrreversibleError


def install(apps, schema_editor):
    from tea.features.wheels.seeding.illustrated import promote

    promote(apps)


def protect(apps, schema_editor):
    if (
        apps.get_model("tea", "WheelVersion")
        .objects.filter(revision__in=[7, 8, 9])
        .exists()
    ):
        raise IrreversibleError(
            "0027_illustrated_editions preserves premium order and issued publications."
        )


class Migration(migrations.Migration):
    dependencies = [("tea", "0026_shared_compositions")]
    operations = [migrations.RunPython(install, protect)]
