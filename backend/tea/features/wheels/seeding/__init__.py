from django.apps import apps
from django.db import connection, transaction

from ..models import CatalogNode, Head, Wheel
from ..queries import offered_editions, read_migration_fixture, read_seed, seed_labels
from ..services import publish_snapshot, refresh_reference
from ..snapshots import build_composition
from ..types import GLAZED_CUP, LANGUAGES, edition_metadata, room_edition


@transaction.atomic
def seed():
    head, _ = Head.objects.select_for_update().get_or_create(pk=1)
    if head.current_id:
        return head.current
    labels = {key: seed_labels(key) for key in LANGUAGES}

    def insert(raw, parent=None):
        for index, item in enumerate(raw.get("children", [])):
            key = item["name"]
            node = CatalogNode.objects.create(
                seed=key,
                **{language: values[key] for language, values in labels.items()},
                parent=parent,
                kind="category" if "children" in item else "leaf",
                position=index,
                color=item.get("color", ""),
            )
            insert(item, node)

    insert(read_seed("aroma-schema"))
    # Before the first projection the planner can still see the
    # empty tables. Refresh statistics once during installation.
    with connection.cursor() as cursor:
        cursor.execute(
            "ANALYZE tea_family, tea_sensorydescriptor, "
            "tea_placement, tea_familymembership"
        )
    return publish_snapshot(head)


def _update_family_colors(families, colors):
    for raw in families:
        key = raw["name"]
        CatalogNode.objects.filter(seed=key, color=raw["color"]).update(
            color=colors[key]
        )


def _update_print_labels(data, labels):
    for language, original in labels.items():
        for key, label in data.get(language, {}).items():
            CatalogNode.objects.filter(seed=key, **{language: original[key]}).update(
                **{language: label}
            )


def _insert_print_branches(branches, labels):
    def additions(node):
        return {key: labels[key][node["seed"]] for key in LANGUAGES if key not in node}

    for position, branch in enumerate(branches, 14):
        root, *leaves = branch["nodes"]
        parent = CatalogNode.objects.create(
            **root,
            **additions(root),
            position=position,
            kind="category",
            ring=branch["ring"],
        )
        for i, leaf in enumerate(leaves):
            CatalogNode.objects.create(
                **leaf, **additions(leaf), parent=parent, position=i, kind="leaf"
            )


def _reverse_original_positions(item):
    children = item.get("children", [])
    for index, child in enumerate(children):
        CatalogNode.objects.filter(
            seed=child["name"], parent__seed=item["name"], position=index
        ).update(position=len(children) - index - 1)
        _reverse_original_positions(child)


@transaction.atomic
def print_edition():
    head = Head.objects.select_for_update().get(pk=1)
    if CatalogNode.objects.filter(seed="taste").exists():
        return head.current
    # Upgrade a pre-print catalog only after its old names are covered.
    if any(None in values for values in CatalogNode.objects.values_list(*LANGUAGES)):
        return head.current
    data = read_seed("print")
    labels = {key: seed_labels(key) for key in LANGUAGES}
    families = read_seed("aroma-schema")["children"]
    _update_family_colors(families, data["colors"])
    _update_print_labels(data, labels)
    _insert_print_branches(data["branches"], labels)
    # The original left half uses counterclockwise positions.
    for family in families[7:]:
        _reverse_original_positions(family)
    return publish_snapshot(head, revision=2)


@transaction.atomic
def initialize_catalog(registry=apps, *, premium=False):
    """Reproduce the 0018 catalog for upgrades and migration tests."""
    heads = registry.get_model("tea", "Head").objects
    head = heads.select_for_update().filter(pk=1).first()
    if not head or not head.current_id or head.default_wheel_id:
        return
    if registry is apps:
        collections = registry.get_model("tea", "Composition").objects
        for name in ("TeaWheel", "TeaRoom"):
            collections.get_or_create(name=name)
    wheels = registry.get_model("tea", "Wheel").objects
    minimal = wheels.create(
        key="minimal", name=GLAZED_CUP, style="minimalist", premium=premium
    )
    wheels.create(
        **room_edition(), **({"composition_id": "TeaRoom"} if registry is apps else {})
    )
    wheels.create(key="lotus", name="Lotus folio", style="lotus", premium=premium)
    refresh_reference(registry, head)
    _seed_minimalist(registry, minimal)
    head.default_wheel = wheels.get(key="room") if premium else minimal
    head.save(update_fields=["default_wheel"])
    return True


def refresh_labels():
    """Update stock names before creating any new publication."""
    legacy = Wheel.objects.filter(current__shared=None)
    legacy.filter(key="room", name="T room").update(name=room_edition()["name"])
    legacy.filter(key="minimal", name="Minimalist").update(name=GLAZED_CUP)


def refresh_offers():
    """Resolve an unavailable default after adding all offers."""
    head = Head.objects.select_for_update().get(pk=1)
    options = offered_editions(head.hidden_choices, free_only=True)
    if not head.default_wheel_id or head.default_wheel_id in options:
        return
    if not options:
        raise ValueError("Enable another free wheel before excluding the default.")
    preferred = (pk for pk, row in options.items() if row["key"] == "shino")
    head.default_wheel_id = next(preferred, next(iter(options)))
    head.save(update_fields=["default_wheel"])


def label_aliases(node, labels):
    return {key: label for key, label in labels.items() if label != getattr(node, key)}


def _seed_minimalist(registry, wheel):
    nodes = registry.get_model("tea", "CatalogNode")
    family = registry.get_model("tea", "Family")
    aroma = registry.get_model("tea", "Aroma")
    group = registry.get_model("tea", "WheelFamily")
    link = registry.get_model("tea", "FamilyAroma")
    versions = registry.get_model("tea", "WheelVersion")
    items = aroma.objects.all()
    if registry is not apps:
        items = items.select_related("node")
    shared = {
        item.node.seed: item.resolved() if registry is apps else item for item in items
    }
    additions = []
    groups = []
    links = []
    for index, raw in enumerate(read_migration_fixture("minimalist")):
        labels = {key: raw[key] for key in LANGUAGES}
        node = nodes(
            seed=f"minimal-family-{index}",
            kind="category",
            color=raw["color"],
            position=index,
            standalone=True,
            **labels,
        )
        groups.append(group(wheel=wheel, family=family(node=node), position=index))
        for position, note in enumerate(raw["notes"]):
            labels = {key: note[key] for key in LANGUAGES}
            item = shared.get(note["id"])
            if item is None:
                item = aroma(
                    node=nodes(
                        seed=note["id"],
                        kind="leaf",
                        position=position,
                        standalone=True,
                        **labels,
                    )
                )
                additions.append(item)
            links.append(
                link(
                    family=groups[-1].family,
                    aroma=item,
                    position=position,
                    labels=label_aliases(item.node, labels),
                )
            )
    if registry is not apps:
        nodes.objects.bulk_create(
            [row.family.node for row in groups] + [item.node for item in additions]
        )
    family.objects.bulk_create([row.family for row in groups])
    aroma.objects.bulk_create(additions)
    group.objects.bulk_create(groups)
    if registry is apps:
        from .membership import stage_members

        stage_members(links)
    else:
        link.objects.bulk_create(links)
    wheel.current = versions.objects.create(
        root=build_composition(groups, links),
        edition=edition_metadata(wheel),
        premium=wheel.premium,
    )
    wheel.save(update_fields=["current"])


def _shino_categories():
    for index, family in enumerate(read_migration_fixture("shino")):
        key = f"shino-family-{index}"
        yield key, None, index, family
        for position, group in enumerate(family["groups"]):
            yield f"shino-group-{index}-{position}", key, position, group


def _shino_membership(registry, wheel, aromas):
    node = registry.get_model("tea", "CatalogNode")
    family = registry.get_model("tea", "Family")
    member = registry.get_model("tea", "WheelFamily")
    link = registry.get_model("tea", "FamilyAroma")
    labels = {
        note["id"]: note
        for row in read_migration_fixture("minimalist")
        for note in row["notes"]
    }
    categories = {}
    groups, links = [], []
    for key, parent, index, raw in _shino_categories():
        entry = node(
            seed=key,
            position=index,
            kind="category",
            color=raw["color"],
            standalone=True,
            **{lang: raw[lang] for lang in LANGUAGES},
        )
        category = categories[key] = family(node=entry)
        groups.append(
            member(
                wheel=wheel,
                family=category,
                position=index,
                parent=categories.get(parent),
            )
        )
        for position, seed in enumerate(raw.get("aromas", [])):
            aroma = aromas[seed]
            aliases = {
                lang: labels[seed][lang]
                for lang in LANGUAGES
                if getattr(aroma.node, lang) != labels[seed][lang]
            }
            links.append(
                link(family=category, aroma=aroma, position=position, labels=aliases)
            )
    if registry is not apps:
        node.objects.bulk_create([item.node for item in categories.values()])
    family.objects.bulk_create(categories.values())
    member.objects.bulk_create(groups)
    if registry is apps:
        from .membership import stage_members

        stage_members(links)
    else:
        link.objects.bulk_create(links)
    return build_composition(groups, links)


@transaction.atomic
def seed_shino(registry=apps):
    head = registry.get_model("tea", "Head").objects.select_for_update().first()
    wheels = registry.get_model("tea", "Wheel").objects
    if not head or not head.default_wheel_id or wheels.filter(key="shino").exists():
        return
    seeds = [s for *_, row in _shino_categories() for s in row.get("aromas", [])]
    items = registry.get_model("tea", "Aroma").objects.select_for_update()
    if registry is apps:
        eligible = CatalogNode.objects.filter(seed__in=seeds, retired=False, ring="")
        items = items.filter(pk__in=list(eligible.values_list("pk", flat=True)))
    else:
        items = items.select_related("node").filter(
            node__seed__in=seeds, node__retired=False, node__ring=""
        )
    aromas = {
        item.node.seed: item.resolved() if registry is apps else item for item in items
    }
    if len(aromas) != len(seeds):
        # A local retirement must not silently return as a new offer.
        return
    wheel = wheels.create(key="shino", name="Shino", style="shino")
    wheel.current = registry.get_model("tea", "WheelVersion").objects.create(
        root=_shino_membership(registry, wheel, aromas), edition=edition_metadata(wheel)
    )
    wheel.save(update_fields=["current"])
