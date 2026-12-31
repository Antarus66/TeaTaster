"""One immutable S3 request per isolated operation and owner decision."""

from base64 import b64encode
from datetime import datetime
import hashlib
import json
import re
import time

from journal import unique

METHODS = {"backup", "empty", "provision", "migrate"}
SETUP = {"provision", "migrate"}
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
    if record["operation"] in SETUP:
        fields.update({"registry_digest", "locations", "sources"})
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
    key = state.get("decision", run)
    require(key == run or (record["operation"] == "drain" and key == run + "-publish"))
    decision, decision_version = load(s3, target, base + "decisions/" + key + ".json")
    if key != run:
        require(decision["action"] == "publish" and decision["authorization"] == "release")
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
            host="www.teawheel.com", mode="closed", deployment=gate["deployment"], version=1
        )
    )
    return dict(
        lock=version,
        decision=decision_version,
        gate=digest((gate, tag)),
        expires=int(issued.timestamp()) + 1500,
        revision=record["revision"],
        configuration=record["configuration"],
        database=record["data"]["database"],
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
    fields = {"source", "args", "context", "issued", "run"}
    if record["operation"] in SETUP:
        fields.update({"challenge", "predecessors", "image_id"})
    require(set(request) == fields)
    require(request["source"] == digest(record) and request["run"] == run)
    require(
        type(request["issued"]) is int
        and 0 <= time.time() - request["issued"] < LIFETIME
    )
    check_args(record, run, request["args"])
    if record["operation"] in SETUP:
        require(request["image_id"] == record["data"]["image_id"])
        require(
            request["predecessors"] == predecessors(record, request, client, account)
        )
    # Check the live fence after the historical reads, immediately before use.
    require(request["context"] == current(record, run, client, account))
    require(time.time() < deadline(record, request))


def deadline(record, request):
    return min(
        record["expires"], request["issued"] + LIFETIME, request["context"]["expires"]
    )


def relay(record, args, client, account):
    stage, run, gate, database, *params = args
    require(database == record["data"]["database"] and re.fullmatch(HEX, database))
    setup = record["operation"] in SETUP
    if setup:
        challenge, *params = params
        require(re.fullmatch("[a-f0-9]{32}", challenge))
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
        if setup:
            request.update(challenge=challenge, image_id=record["data"]["image_id"])
            request["predecessors"] = predecessors(record, request, client, account)
        create(s3, target, path + "request.json", request)
        return "pending"
    require(stage == "poll")
    request, version = load(s3, target, path + "request.json")
    require(request["args"] == params and request["context"]["gate"] == gate)
    if setup:
        require(request["challenge"] == challenge)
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
    expires = deadline(record, request)
    require(time.time() < expires)
    result = execute(
        record | dict(data=params, expires=expires), request["args"], client, account
    )
    validate_result(record, run, result)
    verify(record, run, request, client, account)
    require(load(s3, target, path + "request.json") == (request, version))
    require(time.time() < expires)
    create(
        s3,
        target,
        path + "result.json",
        proof | dict(completed=int(time.time()), result=result),
    )


def marker(record, source, receipt, completed):
    return dict(
        source=source,
        run=receipt["decision"],
        receipt=digest(receipt),
        revision=record["revision"],
        configuration=record["configuration"],
        database=record["data"]["database"],
        completed=completed,
    )


def verified_backup(record, receipt, client, account, bucket):
    """Only the independent verifier creates this marker after archive checks."""
    run = receipt["decision"]
    require(record["operation"] == "verify_backup" and re.fullmatch("[1-9][0-9]*", run))
    require(receipt["database"] == record["data"]["database"])
    require(record["observed"] <= time.time() < record["expires"])
    key = f"maintenance/{record['service']}/{run}/verify_backup/result.json"
    target = dict(Bucket=bucket, ExpectedBucketOwner=account)
    create(
        client("s3"),
        target,
        key,
        marker(record, digest(record), receipt, int(time.time())),
    )


def check_sites(sites):
    require(
        isinstance(sites, list) and len(sites) >= 2 and len(set(sites)) == len(sites)
    )
    require(all(re.fullmatch("[a-z0-9-]{1,48}", s) for s in sites))


def check_drain(request, version, row, sites, database):
    observed = row["observed"]
    require(
        type(observed) is int
        and 0 < observed - request["issued"] < 60
        and observed <= time.time()
    )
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


def predecessors(record, request, client, account):
    """Rebuild the chain from immutable job objects, including their versions."""
    run, context, nonce = request["run"], request["context"], request["challenge"]
    require(re.fullmatch("[a-f0-9]{32}", nonce))
    require(re.fullmatch("sha256:" + HEX, request["image_id"]))
    data = record["data"]["relay"]
    sources = data["sources"]
    migrate = record["operation"] == "migrate"
    initial = "empty" in sources
    expected = {"drain", "backup", "empty" if initial else "verify_backup"}
    if migrate:
        expected.add("provision")
    require(
        sources.keys() == expected
        and all(re.fullmatch(HEX, v) for v in sources.values())
    )
    check_sites(data["locations"])
    database = context["database"]
    target, _ = binding(record, run, account)
    s3 = client("s3")
    base = f"maintenance/{record['service']}/{run}/"
    pins = []

    def read(path):
        pair = load(s3, target, base + path + ".json")
        pins.append(digest(pair))
        return pair

    drain_path = f"drain/{nonce}/"
    challenge, version = read(drain_path + "request")
    issued = challenge["issued"]
    require(type(issued) is int and context["expires"] - 1500 <= issued)
    require(
        challenge
        == dict(
            run=run,
            context=context,
            nonce=nonce,
            source=sources["drain"],
            issued=issued,
        )
    )
    observation, _ = read(drain_path + "result")
    check_drain(challenge, version, observation, data["locations"], database)

    def completed(operation, args, after, **extra):
        prior, version = read(operation + "/request")
        issued = prior["issued"]
        require(type(issued) is int and issued >= after)
        require(
            prior
            == dict(
                run=run,
                source=sources[operation],
                context=context,
                args=args,
                issued=issued,
                **extra,
            )
        )
        claim, _ = read(operation + "/claimed")
        require(claim == dict(request=digest(prior), version=version))
        result, _ = read(operation + "/result")
        end = result["completed"]
        require(
            type(end) is int
            and 0 <= end - issued < LIFETIME
            and end <= request["issued"]
        )
        require(result == claim | dict(completed=end, result=result["result"]))
        if operation != "backup":
            require(result["result"] is True)
        return end, result["result"]

    end, receipt = completed("backup", [run], observation["observed"])
    mode = "initial" if initial else "snapshot"
    validate_result(
        dict(operation="backup", data=dict(mode=mode, database=database)), run, receipt
    )
    if initial:
        end, _ = completed("empty", [database], end)
    else:
        row, _ = read("verify_backup/result")
        verified = row["completed"]
        require(type(verified) is int and end <= verified <= request["issued"])
        require(row == marker(record, sources["verify_backup"], receipt, verified))
        end = verified
    if migrate:
        completed(
            "provision",
            request["args"],
            end,
            challenge=nonce,
            image_id=request["image_id"],
            predecessors=digest(pins),
        )
    return digest(pins)


def drain(record, args, client, account):
    """Require independent multi-site denial and writer quiescence for this lock."""
    stage, run, gate, database, nonce = args
    require(record["operation"] == "drain" and re.fullmatch("[a-f0-9]{32}", nonce))
    data = record["data"]
    require(set(data) == {"relay", "locations", "database"})
    sites = data["locations"]
    check_sites(sites)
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
    check_drain(request, version, row, sites, database)
    require(
        current(record, run, client, account) == context and time.time() - issued < 60
    )
    return True
