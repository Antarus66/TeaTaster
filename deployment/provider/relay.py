"""One immutable S3 request per isolated operation and owner decision."""

from base64 import b64encode
from datetime import datetime
import hashlib
import json
import re
import time

from journal import unique

METHODS = {"backup", "empty", "provision", "migrate"}
HEX = r"[a-f0-9]{64}"
LIMIT = 65536
LIFETIME = 180


def require(value):
    if not value:
        raise ValueError("Unverified maintenance handoff")


def encode(value):
    return json.dumps(
        value, sort_keys=True, allow_nan=False, separators=(",", ":")
    ).encode()


def digest(value):
    return hashlib.sha256(encode(value)).hexdigest()


def checksum(raw):
    return b64encode(hashlib.sha256(raw).digest()).decode()


def load(s3, target, key):
    obj = s3.get_object(**target, Key=key, ChecksumMode="ENABLED")
    with obj["Body"] as body:
        raw = body.read(LIMIT + 1)
    require(0 < len(raw) == obj["ContentLength"] <= LIMIT)
    require(
        obj["ServerSideEncryption"] == "AES256"
        and obj["ChecksumSHA256"] == checksum(raw)
    )
    require(
        isinstance(obj["VersionId"], str)
        and obj["VersionId"] not in ("", "null")
        and obj["ETag"]
    )
    return json.loads(raw, object_pairs_hook=unique), obj["VersionId"]


def create(s3, target, key, value):
    raw = encode(value)
    require(len(raw) <= LIMIT)
    row = s3.put_object(
        **target,
        Key=key,
        Body=raw,
        IfNoneMatch="*",
        ServerSideEncryption="AES256",
        ChecksumSHA256=checksum(raw),
    )
    require(
        row["ServerSideEncryption"] == "AES256"
        and row["ChecksumSHA256"] == checksum(raw)
    )
    require(row["VersionId"] not in (None, "", "null") and row["ETag"])
    return row["VersionId"]


def binding(record, run, account):
    require(
        record["operation"] in METHODS | {"drain"} and re.fullmatch("[1-9][0-9]*", run)
    )
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", record["service"]))
    require(re.fullmatch("[0-9]{12}", account))
    relay = record["data"]["relay"]
    fields = {"bucket", "edge"}
    if record["operation"] in ("provision", "migrate"):
        fields.add("registry_digest")
    require(set(relay) == fields)
    require(re.fullmatch("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", relay["bucket"]))
    require(
        re.fullmatch(
            f"arn:aws:cloudfront::{account}:key-value-store/[a-zA-Z0-9-]+",
            relay["edge"],
        )
    )
    target = dict(Bucket=relay["bucket"], ExpectedBucketOwner=account)
    return target, f"maintenance/{record['service']}/{run}/{record['operation']}/"


def current(record, run, client, account):
    """Tie both sides of the exchange to the live decision, lock and closed edge."""
    target, _ = binding(record, run, account)
    s3 = client("s3")
    base = f"releases/{record['service']}/"
    state, version = load(s3, target, base + "state.json")
    require(state["mode"] == "locked" and state["run"] == run)
    decision, decision_version = load(s3, target, base + "decisions/" + run + ".json")
    require(decision["run"] == run and decision["revision"] == record["revision"])
    require(decision["owner"] == "7629380")
    require(
        decision["action"] == "prepare"
        or (
            record["operation"] == "drain"
            and decision["action"] in ("publish", "rollback")
        )
    )
    issued = datetime.fromisoformat(decision["issued"])
    require(issued.tzinfo is not None and 0 <= time.time() - issued.timestamp() < 1500)
    require(record["observed"] <= time.time() < record["expires"])
    edge = client("cloudfront-keyvaluestore")
    arn = record["data"]["relay"]["edge"]
    tag = edge.describe_key_value_store(KvsARN=arn)["ETag"]
    row = edge.get_key(KvsARN=arn, Key="admission")
    require(
        tag and tag != "*" and tag == edge.describe_key_value_store(KvsARN=arn)["ETag"]
    )
    gate = json.loads(row["Value"], object_pairs_hook=unique)
    require(re.fullmatch(HEX, gate["deployment"]) and type(gate["version"]) is int)
    require(
        gate
        == dict(
            host="teawheel.com", mode="closed", deployment=gate["deployment"], version=1
        )
    )
    return dict(
        lock=version,
        decision=decision_version,
        gate=digest((gate, tag)),
        expires=int(issued.timestamp()) + 1500,
    )


def check_args(record, run, args):
    op = record["operation"]
    if op == "backup":
        require(args == [run])
    elif op == "empty":
        require(args == [record["data"]["database"]] and re.fullmatch(HEX, args[0]))
    else:
        require(op in ("provision", "migrate") and len(args) == 3 and args[2] == run)
        require(re.fullmatch(":" + record["service"] + r"\.api\.[1-9][0-9]*", args[0]))
        require(re.fullmatch("sha256:" + HEX, args[1]))
        require(args[1] == record["data"]["relay"]["registry_digest"])


def verify(record, run, request, client, account):
    require(set(request) == {"source", "args", "context", "issued", "run"})
    require(request["source"] == digest(record) and request["run"] == run)
    require(
        type(request["issued"]) is int
        and 0 <= time.time() - request["issued"] < LIFETIME
    )
    check_args(record, run, request["args"])
    require(request["context"] == current(record, run, client, account))


def relay(record, args, client, account):
    stage, run, gate, database, *params = args
    require(database == record["data"]["database"] and re.fullmatch(HEX, database))
    check_args(record, run, params)
    target, path = binding(record, run, account)
    s3 = client("s3")
    if stage == "submit":
        request = dict(
            source=digest(record),
            run=run,
            args=params,
            context=current(record, run, client, account),
            issued=int(time.time()),
        )
        require(request["context"]["gate"] == gate)
        create(s3, target, path + "request.json", request)
        return "pending"
    require(stage == "poll")
    request, version = load(s3, target, path + "request.json")
    require(request["args"] == params and request["context"]["gate"] == gate)
    verify(record, run, request, client, account)
    pair = read_result(s3, target, path)
    if pair is None:
        return "pending"
    result, _ = pair
    require(set(result) == {"request", "version", "completed", "result"})
    require(result["request"] == digest(request) and result["version"] == version)
    require(
        type(result["completed"]) is int
        and request["issued"] <= result["completed"] <= time.time()
    )
    validate_result(record, run, result["result"])
    verify(record, run, request, client, account)
    return result["result"]


def read_result(s3, target, path):
    key = path + "result.json"
    page = s3.list_objects_v2(**target, Prefix=key, MaxKeys=1)
    require(page["IsTruncated"] is False)
    if page["KeyCount"] == 0 and not page.get("Contents"):
        return None
    require(page["KeyCount"] == 1 and page["Contents"][0]["Key"] == key)
    return load(s3, target, key)


def validate_result(record, run, value):
    if record["operation"] != "backup":
        require(value is True)
        return
    require(isinstance(value, dict))
    if record["data"]["mode"] == "initial":
        require(set(value) == {"empty"} and value["empty"] is True)
        return
    require(record["data"]["mode"] == "snapshot")
    require(
        set(value)
        == {
            "database",
            "decision",
            "created",
            "version",
            "key",
            "bytes",
            "checksum",
            "postgres",
            "counts",
            "migrations",
            "tables",
            "run",
        }
    )
    require(
        value["database"] == record["data"]["database"] and value["decision"] == run
    )
    require(
        re.fullmatch("[a-f0-9]{32}", value["run"])
        and value["key"] == f"archives/{value['run']}.dump"
    )
    require(
        type(value["bytes"]) is int and value["bytes"] > 0 and value["postgres"] == 17
    )
    # verify_backup independently reads the archive and inventory before setup.


def consume(record, run, client, account, execute):
    """Only on the dedicated worker. Claim before work and never retry a claim."""
    target, path = binding(record, run, account)
    s3 = client("s3")
    request, version = load(s3, target, path + "request.json")
    verify(record, run, request, client, account)
    proof = dict(request=digest(request), version=version)
    create(s3, target, path + "claimed.json", proof)
    verify(record, run, request, client, account)
    params = record["data"].copy()
    del params["relay"]
    deadline = min(
        record["expires"], request["issued"] + LIFETIME, request["context"]["expires"]
    )
    require(time.time() < deadline)
    result = execute(
        record | dict(data=params, expires=deadline), request["args"], client, account
    )
    validate_result(record, run, result)
    verify(record, run, request, client, account)
    require(load(s3, target, path + "request.json") == (request, version))
    create(
        s3,
        target,
        path + "result.json",
        proof | dict(completed=int(time.time()), result=result),
    )


def drain(record, args, client, account):
    """Require independent multi-site denial and writer quiescence for this lock."""
    stage, run, gate, database, nonce = args
    require(record["operation"] == "drain" and re.fullmatch("[a-f0-9]{32}", nonce))
    data = record["data"]
    require(set(data) == {"relay", "locations", "database"})
    sites = data["locations"]
    require(
        isinstance(sites, list) and len(sites) >= 2 and len(set(sites)) == len(sites)
    )
    require(all(re.fullmatch("[a-z0-9-]{1,48}", s) for s in sites))
    require(re.fullmatch(HEX, database) and database == data["database"])
    target, path = binding(record, run, account)
    path += nonce + "/"
    context = current(record, run, client, account)
    require(context["gate"] == gate)
    expected = dict(context=context, run=run, source=digest(record), nonce=nonce)
    s3 = client("s3")
    if stage == "submit":
        create(
            s3, target, path + "request.json", expected | dict(issued=int(time.time()))
        )
        return "pending"
    require(stage == "poll")
    request, version = load(s3, target, path + "request.json")
    issued = request["issued"]
    require(request == expected | dict(issued=issued))
    require(type(issued) is int and 0 <= time.time() - issued < 60)
    pair = read_result(s3, target, path)
    if pair is None:
        return "pending"
    row, _ = pair
    observed = row["observed"]
    require(type(observed) is int and issued < observed <= time.time())
    require(
        row
        == dict(
            request=digest(request),
            version=version,
            observed=observed,
            database=database,
            locations=dict.fromkeys(sites, 503),
            active_writers=[],
            running_jobs=[],
        )
    )
    require(
        current(record, run, client, account) == context and time.time() - issued < 60
    )
    return True
