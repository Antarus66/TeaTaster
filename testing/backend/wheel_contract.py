"""The reviewed catalog additions to the protected release."""

import json
import random
from pathlib import Path
from uuid import UUID

from contracts import fingerprint

MIGRATION = "0018_wheel_catalog"
SQUASH = "0018_squashed_0031_wheel_catalog"
SQUASH_DIGEST = "c01560f95e5c849b672e401880954a23712075e6f8afaea138cf2aa35e55278d"
MEMBERSHIPS = "0030_collection_memberships"
MEMBERSHIPS_DIGEST = "9f1b8ad2db133f4873789d9438c1e6a02e85ec96b549380d9f4dbcc1c80126cc"
DROP = "0032_remove_obsolete_teawheel"
DROP_DIGEST = "59d308b9109af64a25b28f613922a3501cb9672a81e4eee8d753781f1462d6b9"
DECISIONS = "0031_descriptor_decisions"
DECISIONS_DIGEST = "15011cc21204a5b64b71626dafac32a8963ab71f5f1c5f9b3eebdab2d66b6179"
VOCABULARY = "0029_sensory_vocabulary"
VOCABULARY_DIGEST = "343aaf8e17cbe0121b950bbf2be2dd099f4b033b5a38617497b0a9a6a73beb7e"
NAMED = "0028_named_wheels"
NAMED_DIGEST = "d742505b10357e1a0e50d0b2c92a9630eecc6f6837c2e3d5c6959ca1103dcafb"
ILLUSTRATED = "0027_illustrated_editions"
ILLUSTRATED_DIGEST = "260ca31e277c12d45a4271104679f0caeef0d77a2f166b9b17bb82e697c5fd2a"
SHARED = "0026_shared_compositions"
SHARED_DIGEST = "e784b27371b569ba98b6c7d8adc91e11f9572e5b5ab1b27f94b6b0546cb5da0c"
PICKER_ORDER = "0025_picker_order"
ORDER_DIGEST = "c6270f89633a7cdc763059668cc68e8a59ef37715ace05109adf81175239d32d"
FULL_CATALOG = "0024_merge_citrus_mountains"
FULL_DIGEST = "a07aa95d4ab1ea86da3c77e56cb93d0bbf141aa7da8e173c43d3a0a9f56f4056"
COMBINED_MIGRATION = "0023_citrus_shino"
COMBINED_DIGEST = "3b5ccdc470be707d11a96e75f646487cca263bbefe04ae4febc2a983008d6e6d"
CITRUS_MIGRATION = "0022_citrus"
CITRUS_DIGEST = "03d5934db05638dfc06d07565cda5160257149c1a9e6a1cb1a20e340c0af58e3"
CITRUS = dict(key="citrus", name="Citrus", style="citrus", artwork_version=1)
AVAILABILITY = "0019_wheel_availability"
CATALOG_JOIN = "0022_merge_shino_mountains"
CATALOG_JOIN_DIGEST = "f61873e0e51e3a848dcb02d147a0624c234ba4ce28b9663ed814ab0128f7eee0"
MOUNTAINS = "0021_cloudy_mountains"
MOUNTAINS_DIGEST = "25250bb7bea6204d102a34f519534313fcb4cb857f476663840fdcb0ef396bc4"
CLOUDY = dict(
    key="cloudy-mountains",
    name="Cloudy Mountains",
    style="cloudy-mountains",
    artwork_version=1,
)
AVAILABILITY_DIGEST = "4c92e350d2009b496cbff393f0533cd669027aa58fc913e36463ca8cd515958b"
PREVIEWS = ["brush", "ripple", "folds"]
MIGRATION_DIGEST = "4373156921be31095bc0cedbeba57e9a288346d39000887e0d459156c4d01e1a"
SEED = Path(__file__).resolve().parents[2] / "backend/tea/seed"
FLOWING = dict(key="minimal", name="Glazed Cup", style="minimalist", artwork_version=2)
ROOM = dict(key="room", name="Tea Room", style="classic", artwork_version=1)
LOTUS = dict(key="lotus", name="Lotus folio", style="lotus", artwork_version=2)


DEFAULT_MIGRATION = "0022_shino_default"
DEFAULT_DIGEST = "82522e76aec4880aba8c05fd394a8da9cc9ec90f499f2112e1241fe313b058d8"
MERGE_MIGRATION = "0021_merge_shino_terms"
MERGE_DIGEST = "66030a0dbf97e466ac6303c7c4acdfdd12e18ed62b04b73a937e37a88a63faf1"
SHINO_MIGRATION = "0020_shino"
SHINO_DIGEST = "5637d76111917340bc7bbbccb4ab2c6a4bb4889ad54042f0710c9d1111900837"
SHINO = dict(key="shino", name="Shino", style="shino", artwork_version=1)


def extend_runtime(runtime):
    runtime["migrations"][MIGRATION + ".py"] = MIGRATION_DIGEST
    runtime["migrations"][AVAILABILITY + ".py"] = AVAILABILITY_DIGEST
    runtime["migrations"][MOUNTAINS + ".py"] = MOUNTAINS_DIGEST
    runtime["migrations"][SHINO_MIGRATION + ".py"] = SHINO_DIGEST
    runtime["migrations"][MERGE_MIGRATION + ".py"] = MERGE_DIGEST
    runtime["migrations"][DEFAULT_MIGRATION + ".py"] = DEFAULT_DIGEST
    runtime["migrations"][CATALOG_JOIN + ".py"] = CATALOG_JOIN_DIGEST
    runtime["seed"]["applied"].extend(
        [
            MIGRATION,
            AVAILABILITY,
            SHINO_MIGRATION,
            MOUNTAINS,
            MERGE_MIGRATION,
            CATALOG_JOIN,
            DEFAULT_MIGRATION,
        ]
    )
    keys = set(runtime["seed"]["keys"])
    standard_tree(keys.add)
    if len(keys) != 280:
        raise ValueError("Check TeaWheel family and aroma identities.")
    runtime["seed"]["keys"] = sorted(keys)
    runtime["seed"]["published"] = [4, 2]
    runtime["migrations"][DROP + ".py"] = DROP_DIGEST
    runtime["seed"]["applied"].append(DROP)
    runtime["migrations"][SHARED + ".py"] = SHARED_DIGEST
    runtime["seed"]["applied"].extend([SHARED, ILLUSTRATED, NAMED])
    runtime["migrations"][VOCABULARY + ".py"] = VOCABULARY_DIGEST
    runtime["seed"]["applied"].append(VOCABULARY)
    runtime["migrations"][MEMBERSHIPS + ".py"] = MEMBERSHIPS_DIGEST
    runtime["seed"]["applied"].append(MEMBERSHIPS)
    runtime["migrations"][DECISIONS + ".py"] = DECISIONS_DIGEST
    runtime["seed"]["applied"].append(DECISIONS)
    runtime["migrations"][SQUASH + ".py"] = SQUASH_DIGEST
    runtime["seed"]["applied"].append(SQUASH)
    runtime["migrations"][NAMED + ".py"] = NAMED_DIGEST
    runtime["migrations"][ILLUSTRATED + ".py"] = ILLUSTRATED_DIGEST
    runtime["migrations"][CITRUS_MIGRATION + ".py"] = CITRUS_DIGEST
    runtime["migrations"][COMBINED_MIGRATION + ".py"] = COMBINED_DIGEST
    runtime["migrations"][FULL_CATALOG + ".py"] = FULL_DIGEST
    runtime["migrations"][PICKER_ORDER + ".py"] = ORDER_DIGEST
    runtime["seed"]["applied"].extend(
        [CITRUS_MIGRATION, COMBINED_MIGRATION, FULL_CATALOG, PICKER_ORDER]
    )


def standard_tree(identifier):
    """Check both copies of the approved TeaWheel data."""
    raw = (SEED / "tea-wheel.json").read_bytes()
    preview = (
        SEED.parents[2]
        / "frontend/src/design-system/organisms/StyleGallery/WheelPreview/flowing.json"
    )
    digest = "ef5d107d4fb4af6e0b81728d7f6343822b2a1bfe200c5e78b35454917e5de511"
    if fingerprint(raw) != digest or json.loads(preview.read_bytes()) != json.loads(
        raw
    ):
        raise ValueError("Check the selected TeaWheel seed and gallery preview.")
    families = []
    for index, row in enumerate(json.loads(raw), 16):
        key = f"flowing-family-{index}"
        groups = row.pop("groups")
        family = dict(row, kind="category", id=identifier(key), family_key=key)
        family["children"] = []
        families.append(family)
        for j, group in enumerate(groups):
            notes = group.pop("notes")
            group.update(kind="category", id=identifier(f"flowing-group-{index}-{j}"))
            group["children"] = [
                dict(note, id=identifier(note["id"]), kind="leaf", color="")
                for note in notes
            ]
            family["children"].append(group)
    return dict(color="white", children=families)


def check_editions(wheels):
    """Verify each historical and shared publication."""
    first, room, *shared = wheels
    grouped = standard_tree(str)
    expected = [
        (3, grouped),
        (2, room["root"]),
        (6, grouped),
        (14, grouped),
        (4, grouped),
        (5, grouped),
        (7, grouped),
        (8, grouped),
        (9, grouped),
    ]
    for index, ((revision, root), value) in enumerate(
        zip(expected, shared, strict=True), 3
    ):
        if value != {"id": index, "revision": revision, "root": root}:
            raise ValueError(
                f"Incorrect publication {index}, expected revision {revision}."
            )
    return [first, room]


def extend_schema(schema):
    models = schema["components"]["schemas"]
    edition = {
        "key": {"type": "string", "maxLength": 50, "pattern": "^[-a-zA-Z0-9_]+$"},
        "name": {"type": "string", "maxLength": 100},
        "style": {"type": "string", "maxLength": 20},
        "artwork_version": {"type": "integer", "minimum": 1},
    }
    option = edition | {"id": {"type": "integer", "minimum": 1}}
    for name, fields in [("WheelEdition", edition), ("WheelOption", option)]:
        models[name] = {
            "type": "object",
            "properties": fields,
            "required": sorted(fields),
        }
        fields.update(
            composition={"$ref": "#/components/schemas/CompositionEnum"},
            premium={"type": "boolean"},
        )
    models["CompositionEnum"] = {
        "type": "string",
        "enum": ["TeaWheel", "TeaRoom"],
        "description": "* `TeaWheel` - TeaWheel\n* `TeaRoom` - TeaRoom",
    }
    models["PreviewsEnum"] = {
        "type": "string",
        "enum": PREVIEWS,
        "description": "\n".join(f"* `{key}` - {key}" for key in PREVIEWS),
    }
    models["WheelNode"]["properties"]["family_key"] = {
        "type": "string",
        "pattern": "^flowing-family-[0-9]+$",
    }
    models["Wheel"]["properties"].update(
        premium_order={"type": "array", "items": {"type": "string", "maxLength": 50}},
        previews={
            "type": "array",
            "items": {"$ref": "#/components/schemas/PreviewsEnum"},
        },
        edition={"$ref": "#/components/schemas/WheelEdition"},
        alternatives={
            "type": "array",
            "items": {"$ref": "#/components/schemas/WheelOption"},
        },
    )
    return schema


def jsonb(node):
    if "children" in node:
        node["children"] = [jsonb(child) for child in node["children"]]
    return dict(sorted(node.items(), key=lambda pair: (len(pair[0]), pair[0])))


def http_tree():
    """Replay the synthetic UUID sequence from the historical probe."""
    stream = random.Random(396)
    keys = {}

    def identifier(seed):
        if seed not in keys:
            keys[seed] = str(UUID(bytes=stream.randbytes(16), version=4))
        return keys[seed]

    def original(node):
        for child in node.get("children", []):
            identifier(child["name"])
            original(child)

    original(json.loads((SEED / "aroma-schema.json").read_text()))
    for branch in json.loads((SEED / "print.json").read_text())["branches"]:
        for node in branch["nodes"]:
            identifier(node["seed"])
    return jsonb(standard_tree(identifier))


def extend_http(projected):
    routes = projected["routes"]
    original = [row for row in routes if row[0].startswith("admin/tea/wheelversion/")]
    index = routes.index(original[-1]) + 1
    routes[index:index] = [
        [
            path.replace("wheelversion", model),
            name and name.replace("wheelversion", model),
            args,
        ]
        for model in ("aroma", "family", "composition", "wheel")
        for path, name, args in original
    ]
    changelist = next(row for row in routes if row[0] == "admin/tea/wheel/")
    routes.insert(
        routes.index(changelist),
        ["admin/tea/wheel/availability/", "tea_wheel_availability", []],
    )
    room = ROOM | {"composition": "TeaRoom", "premium": False}
    shino = SHINO | {"composition": "TeaWheel", "premium": False}
    free = {"composition": "TeaWheel", "premium": False}
    paid = {"composition": "TeaWheel", "premium": True}
    reads = projected["versioned"]
    reads["/api/v2/wheels/4/"] = reads.pop("/api/v2/wheels/2/")
    for path, read in reads.items():
        body = json.loads(read["body"])
        if path.endswith("/current/"):
            body.update(
                id=6,
                revision=14,
                root=http_tree(),
                edition=shino,
                alternatives=[
                    shino | {"id": 6},
                    FLOWING | paid | {"id": 3},
                    room | {"id": 4},
                    LOTUS | paid | {"id": 5},
                    CLOUDY | free | {"id": 7},
                    CITRUS | free | {"id": 8},
                    *[
                        dict(
                            key=key,
                            name=name,
                            style=style,
                            artwork_version=1,
                            **paid,
                            id=i,
                        )
                        for i, (key, name, style) in enumerate(
                            [
                                ("ink-currents", "Ink currents", "brush"),
                                ("ripple-pools", "Ripple pools", "ripple"),
                                ("mountain-fan", "Mountain fan", "folds"),
                            ],
                            9,
                        )
                    ],
                ],
                previews=[],
            )
        else:
            body.update(id=4, edition=room)
        read["body"] = json.dumps(body, separators=(",", ":"), ensure_ascii=False)
        read["head"][2] = str(len(read["body"].encode()))
