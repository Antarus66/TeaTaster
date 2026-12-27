"""Reviewed v1 deltas on top of the original and Czech contracts."""

import json
from copy import deepcopy
from hashlib import sha256
from pathlib import Path

from contracts import fingerprint

MIGRATIONS = {
    "0012_api_receipts": (
        "c7eb5deb4cc44a29682e2b21d628a0454fae241508a9d537b3186370bea79382"
    ),
    "0013_backfill_identities": (
        "fad02f7cfe4bd244b643c73b3ef0b235ab77404000a6609d9600f7ec98c55ad9"
    ),
    "0014_lifecycle_version": (
        "79c76664caa70173c1ead14eff0770345caa1780e4a7a5f8e18dd814c965b4ad"
    ),
    "0015_identity_premium_styles": (
        "91c7d55df854ce247b627a9af93077d19a85a3ebf64f0d8c910c18fd90adec09"
    ),
    "0015_retention": (
        "0225bfebe8485077c23f249f593ee50825e68283161836a519de4993b102d12d"
    ),
    "0016_terms_receipt": (
        "dea1cb13f0104f173b18d86177b901af9335a73370d840459e215c86f5b5a091"
    ),
    "0017_merge_styles_and_terms": (
        "5ab014206f6e74fe3a8b97ac91599640e97517cb56ddf7e8cdff51eea5aeea98"
    ),
}
SCHEMA_DIGEST = "84a6e967e6417e7277d1436fbc9419af66c43e27511d2f0d039866de9e1d4e95"
PATCH = "application/json, application/x-www-form-urlencoded, multipart/form-data"


def extend_runtime(runtime):
    for name, digest in MIGRATIONS.items():
        runtime["migrations"][name + ".py"] = digest
        runtime["seed"]["applied"].append(name)


def expected_schema(original):
    delta = Path(__file__).with_name("v1_schema_delta.json").read_bytes()
    if fingerprint(delta) != SCHEMA_DIGEST:
        raise ValueError("Check the v1 schema review.")
    schema = deepcopy(original)
    for path, value in json.loads(delta):
        target = schema
        for key in path[:-1]:
            target = target[key]
        if value is None:
            del target[path[-1]]
        else:
            target[path[-1]] = value
    return schema


def render(case, body):
    case["body"] = json.dumps(body, separators=(",", ":"), ensure_ascii=False)
    case["headers"]["Content-Length"] = str(len(case["body"].encode()))


def grant_headers(cases):
    for index in (32, 33, 34, 35, 37, 38, 40, 41, 114, 115, 116, 117, 118):
        cases[index]["headers"]["Vary"] = "Cookie"
    del cases[120]["headers"]["Vary"]
    for index in (32, 34, 35, 38, 41, 114):
        body = cases[41 if index == 114 else index]["body"]
        revision = json.loads(body)["revision"]
        digest = sha256(f"share-v1:{revision}:{body}".encode()).hexdigest()
        cases[index]["headers"]["ETag"] = f'"{digest}"'
    options = json.loads(cases[115]["body"])
    options["renders"].remove("text/html")
    render(cases[115], options)


def expected_http(original):
    data = deepcopy(original)
    data["routes"][103][1] = "tea-detail"
    data["routes"][105][1] = "tasting-detail"
    cases = {int(key[:3]): case for key, case in data["requests"].items()}
    for index in (0, 1, 2, 3, 5, 6, 7, 167, 170):
        cases[index]["headers"]["Allow"] = "GET, HEAD, OPTIONS"
    for index, get in ((43, 2), (57, 0), (64, 6), (71, 5)):
        for offset in (0, 1, 2, 3, 4, 6):
            cases[index + offset]["headers"]["Allow"] = "GET, HEAD, OPTIONS"
        case = cases[index]
        case["status"] = 200
        case["headers"]["Content-Length"] = cases[get]["headers"]["Content-Length"]
        case["cookies"] = cases[get]["cookies"]
    for index, resource in ((12, "teas"), (23, "tastings")):
        cases[index]["headers"]["Location"] = f"/api/v1/{resource}/1/"
    for index in (15, 16, 17, *range(28, 36), 37, 38, 40, 41, 164, 165):
        cases[index]["headers"]["Accept-Patch"] = PATCH
    for start in (92, 107, 114):
        for offset in (0, 1, 2, 3, 4, 6):
            cases[start + offset]["headers"]["Accept-Patch"] = PATCH
    grant_headers(cases)
    for index in (101, 115, 150):
        options = json.loads(cases[index]["body"])
        options["parses"] = ["application/json"]
        render(cases[index], options)
    for index in (32, 33, 34, 35, 37, 38, 40, 41, 114, 115, 116, 117, 118, 120):
        cases[index]["headers"]["Accept-Patch"] = "application/json"
    page = json.loads(cases[158]["body"])
    page["results"][0]["entry_version"] = "b86af175-6385-4db6-862f-a150fd70df6c"
    render(cases[158], page)
    receipt = json.loads(cases[23]["body"])
    data["database"]["tea.PurgedReceipt"] = [
        {
            "id": 1,
            "owner_id": 1,
            "draft_id": receipt["draft_id"],
            "tasting_id": receipt["id"],
            "fingerprint": (
                "f2b7ea9e3aef5ddcc934d67d6234e79e2ee7a406ed91335c4e4b10272b64dcc2"
            ),
        }
    ]
    return data
