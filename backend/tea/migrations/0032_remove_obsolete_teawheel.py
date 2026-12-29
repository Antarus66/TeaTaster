"""Remove superseded TeaWheel data, including its test tastings."""

from django.db import migrations

# Only these immutable tables need a temporary exception. PostgreSQL
# holds the table locks until this entire migration commits or rolls back.
GUARDS = (
    ("tea_wheelversion", "protect_wheel"),
    ("tea_compositionversion", "protect_composition"),
    ("tea_wheeltranslation", "protect_czech"),
    ("tea_membershiparchive", "keep_archive"),
    ("tea_sensorydescriptor", "keep_descriptor_identity"),
)


def replace_source(apps):
    from tea.features.wheels.models import Wheel
    from tea.features.wheels.seeding.standard import install_standard
    from tea.features.wheels.services.compositions import issue, publish_collection

    placements = apps.get_model("tea", "Placement").objects
    old = placements.filter(composition_id="TeaWheel")
    if not old.filter(family__seed="flowing-family-0").exists():
        return
    if old.exclude(family__seed__startswith="flowing-").exists():
        raise ValueError("Check custom TeaWheel placements before replacement.")
    old.filter(parent__isnull=False).delete()
    old.delete()
    shared = publish_collection("TeaWheel", install_standard())
    wheels = Wheel.objects.select_for_update().filter(composition_id="TeaWheel")
    for wheel in wheels.order_by("pk"):
        wheel.overrides = {}
        wheel.save(update_fields=["overrides"])
        issue(wheel, shared)


def remove_publications(apps, current):
    def rows(name):
        return apps.get_model("tea", name).objects

    obsolete = (
        rows("CompositionVersion").filter(composition_id="TeaWheel").exclude(pk=current)
    )
    versions = rows("WheelVersion")
    legacy = versions.filter(
        shared_id=None,
        edition__key__in=["minimal", "lotus", "shino", "cloudy-mountains", "citrus"],
    )
    retired = legacy | versions.filter(shared__in=obsolete)
    rows("Tasting").filter(wheel__in=retired).delete()
    rows("WheelTranslation").filter(version__in=retired).delete()
    rows("WheelOperation").filter(publication__in=retired).delete()
    retired.delete()
    obsolete.delete()
    rows("MembershipArchive").filter(key="minimalist-v1").delete()


def remove_vocabulary(apps):
    members = apps.get_model("tea", "FamilyMembership").objects
    placements = apps.get_model("tea", "Placement").objects
    families = apps.get_model("tea", "Family").objects
    families.filter(
        standalone=True,
        seed__regex=r"^(minimal-family-|(shino|flowing)-(family|group)-)([0-9]|1[0-5])(-|$)",
    ).exclude(
        pk__in=placements.filter(family_id__isnull=False).values("family_id")
    ).delete()
    descriptors = apps.get_model("tea", "SensoryDescriptor").objects
    unused = descriptors.filter(
        standalone=True, seed__regex=r"^sample-[0-9]+-[0-9]+$", canonical_id=None
    ).exclude(pk__in=members.values("descriptor_id"))
    unused.exclude(
        pk__in=members.filter(source_descriptor_id__isnull=False).values(
            "source_descriptor_id"
        )
    ).exclude(
        pk__in=descriptors.filter(canonical_id__isnull=False).values("canonical_id")
    ).exclude(pk__in=apps.get_model("tea", "Pick").objects.values("node_id")).delete()


def clear_staged_wheels(apps, head):
    """Handle pre-0026 installations still waiting for translation review."""
    wheels = apps.get_model("tea", "Wheel").objects
    staged = wheels.filter(
        composition_id="TeaWheel", key__in=["minimal", "lotus", "shino"]
    )
    if staged.filter(pk=head.default_wheel_id).exists():
        head.default_wheel = wheels.get(key="room")
        head.save(update_fields=["default_wheel"])
    placements = apps.get_model("tea", "Placement")._base_manager.filter(
        composition_id=None,
        family__standalone=True,
        family__seed__regex=r"^(minimal|shino)-(family|group)-",
    )
    placements.filter(parent__isnull=False).delete()
    placements.delete()
    staged.update(current_id=None)
    staged.delete()


def clean(apps, editor):
    head = apps.get_model("tea", "Head").objects.select_for_update().first()
    if not head:
        return
    collections = apps.get_model("tea", "Composition").objects
    for table, trigger in GUARDS:
        editor.execute(f"ALTER TABLE {table} DISABLE TRIGGER {trigger}")
    if collections.get(pk="TeaWheel").current_id:
        replace_source(apps)
    else:
        clear_staged_wheels(apps, head)
    remove_publications(apps, collections.get(pk="TeaWheel").current_id)
    remove_vocabulary(apps)
    editor.execute("SET CONSTRAINTS ALL IMMEDIATE")
    for table, trigger in GUARDS:
        editor.execute(f"ALTER TABLE {table} ENABLE TRIGGER {trigger}")
    editor.execute("SET CONSTRAINTS ALL DEFERRED")


class Migration(migrations.Migration):
    dependencies = [("tea", "0031_descriptor_decisions")]
    operations = [migrations.RunPython(clean)]
