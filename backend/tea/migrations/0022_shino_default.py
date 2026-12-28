from django.db import migrations


def switch_catalog(apps, schema_editor):
    from tea.features.wheels.snapshots import project_root

    head = apps.get_model("tea", "Head").objects.select_for_update().first()
    wheels = apps.get_model("tea", "Wheel").objects
    versions = apps.get_model("tea", "WheelVersion").objects
    shino = wheels.filter(key="shino", premium=False, current__premium=False).first()
    if not head or not shino:
        return
    head.default_wheel = shino
    head.hidden_choices = [pk for pk in head.hidden_choices if pk != shino.pk]
    head.save(update_fields=["default_wheel", "hidden_choices"])

    # Preserve free publications for pinned drafts. Republish both Glazed Cup
    # artworks so a later rollback cannot restore a free offer.
    for wheel in wheels.filter(key__in=["minimal", "lotus"]).order_by("pk"):
        if wheel.premium and wheel.current_id and wheel.current.premium:
            continue
        originals = versions.filter(pk=wheel.current_id)
        if wheel.key == "minimal":
            originals = versions.filter(edition__key="minimal")
        for old in originals.filter(premium=False).order_by("pk"):
            new = versions.create(
                root=project_root(
                    old.root, old.translations.values("language", "labels")
                ),
                edition=old.edition,
                revision=old.revision,
                premium=True,
            )
            if old.pk == wheel.current_id:
                wheel.current = new
        wheel.premium = True
        wheel.save(update_fields=["current", "premium"])


class Migration(migrations.Migration):
    dependencies = [("tea", "0021_merge_shino_terms")]
    operations = [migrations.RunPython(switch_catalog, migrations.RunPython.noop)]
