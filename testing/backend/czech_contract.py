"""Check additions without changing the original reference."""

import json
from copy import deepcopy
from pathlib import Path

from contracts import fingerprint

MIGRATION = "0010_czech_labels"
TRANSLATIONS = "0011_wheel_translations"
TRANSLATIONS_DIGEST = "96599ac2841046d721d29060b3631d7accf029f17554ca8b9dd904fe1ec7cd70"
MIGRATION_DIGEST = "0d48869565b5eb14d84b1983b8c9216f443bdca437b43494188aaa7186e34593"
SEED_DIGEST = "0f265207718e1bc86ff028087c6dd3861e0ee1505ec2d66bc176fda5d8e44e79"
SEED = Path(__file__).resolve().parents[2] / "backend/tea/seed/cs.json"


def expected_schema(original):
    schema = deepcopy(original)
    for name in ("Choice", "CardChoice"):
        props = schema["components"]["schemas"][name]["properties"]
        props["cs"] = {"type": "string", "maxLength": 100}
    for path in ("current", "{id}"):
        response = schema["paths"][f"/api/v1/wheels/{path}/"]["get"]["responses"]["200"]
        sample = response["content"]["application/json"]["examples"]["PublishedWheel"]
        sample["value"]["root"]["children"][0]["cs"] = "Čaj"
    return schema


def extend_runtime(runtime):
    runtime["migrations"][MIGRATION + ".py"] = MIGRATION_DIGEST
    runtime["migrations"][TRANSLATIONS + ".py"] = TRANSLATIONS_DIGEST
    runtime["seed"]["applied"].extend([MIGRATION, TRANSLATIONS])


def check_published_names(wheels):
    """Check names before comparing the original digest."""
    seed = json.loads(SEED.read_text())

    def check(root):
        for node in root.get("children", []):
            if node.pop("cs", None) != seed[node["id"]]:
                raise ValueError("Unexpected published Czech name.")
            check(node)

    for wheel in wheels:
        check(wheel["root"])


def enrich(body, labels):
    if isinstance(body, list):
        return [enrich(item, labels) for item in body]
    if not isinstance(body, dict):
        return body
    result = {}
    for key, value in body.items():
        # PostgreSQL jsonb sorts equal length keys lexically.
        if key == "en" and {"id", "kind", "ua"} <= body.keys():
            result["cs"] = labels[body["id"]]
        result[key] = enrich(value, labels)
        if key == "ua" and "en" in body and "kind" not in body:
            result["cs"] = labels[body["id"]]
    return result


def extend_requests(requests, labels):
    sizes = {}
    for case in requests.values():
        if not case["body"].startswith("{"):
            continue
        body = json.loads(case["body"])
        expected = enrich(body, labels)
        if body == expected:
            continue
        case["body"] = json.dumps(expected, ensure_ascii=False, separators=(",", ":"))
        headers = case["headers"]
        if "Content-Length" in headers:
            length = str(len(case["body"].encode()))
            sizes[headers["Content-Length"]] = length
            headers["Content-Length"] = length
    for name, case in requests.items():
        if name.endswith(" head"):
            headers = case["headers"]
            if headers.get("Content-Length") in sizes:
                headers["Content-Length"] = sizes[headers["Content-Length"]]


def expected_http(original):
    data = deepcopy(original)
    database = data["database"]
    if fingerprint(SEED.read_bytes()) != SEED_DIGEST:
        raise ValueError("Check Czech seed review.")
    seed = json.loads(SEED.read_text())
    labels = {}
    for node in database["tea.CatalogNode"]:
        node["cs"] = labels[node["id"]] = seed[node["seed"]]
    database["tea.WheelTranslation"] = []
    for version in database["tea.WheelVersion"]:
        version["root"] = enrich(version["root"], labels)
    extend_requests(data["requests"], labels)
    return data
