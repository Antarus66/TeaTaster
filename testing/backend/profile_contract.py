"""Approved active timeline additions after v1 retirement."""


def ref(name):
    return {"$ref": "#/components/schemas/" + name}


def array(name):
    return {"type": "array", "items": ref(name)}


def record(required, **optional):
    return {
        "type": "object",
        "properties": required | optional,
        "required": sorted(required),
    }


def extend_schema(schema):
    models = schema["components"]["schemas"]
    positive = {"type": "integer", "minimum": 1}
    index = {"type": "integer", "minimum": 0}
    models["RingEnum"] = {
        "enum": ["taste", "character"],
        "type": "string",
        "description": "* `taste` - taste\n* `character` - character",
    }
    models["ProfileBand"] = record(
        {
            **{
                k: models["CardChoice"]["properties"][k]
                for k in ("id", "en", "ua", "color")
            },
            "start": index,
            "end": positive,
            "depth": index,
        },
        cs={"type": "string", "maxLength": 100},
        ring=ref("RingEnum"),
        family_key={"type": "string"},
    )
    models["ProfileDrawing"] = record(
        {
            "color": {"type": "string"},
            "slots": array("CardChoice"),
            "bands": array("ProfileBand"),
        }
    )
    models["ProfileFace"] = record(
        {
            "publication_id": positive,
            "revision": positive,
            "drawing": {"nullable": True, "allOf": [ref("ProfileDrawing")]},
        },
        edition=ref("WheelEdition"),
    )
    models["ProfileGroup"] = record(
        {"picks": {"type": "array", "items": {"type": "string", "format": "uuid"}}},
        number=positive | {"maximum": 20},
        intensities={
            "type": "object",
            "additionalProperties": positive | {"maximum": 5},
        },
    )
    models["CardProfile"] = record(
        {"publication_id": positive, "groups": array("ProfileGroup")}
    )
    for name, field, definition in (
        ("Timeline", "profile_faces", array("ProfileFace")),
        ("Card", "profile", {"allOf": [ref("CardProfile")], "readOnly": True}),
    ):
        model = models[name]
        model["properties"][field] = definition
        model["required"] = sorted([*model["required"], field])
    return schema
