"""Read-only release checks. Trust only protected sources and live readbacks."""

import base64
from datetime import datetime, timedelta, timezone
import json
import re
import time

from journal import unique
from monitor import REQUIRED, checksum, inventory_matches, verified_drill
from storage import archive_inventory, version_reference


HEX = r"[a-f0-9]{64}"
RUN = r"[a-f0-9]{32}"
LIMIT = 65536


def require(condition):
    if not condition:
        raise ValueError("Unverified recovery")


def instant(value):
    point = datetime.fromisoformat(value)
    require(point.utcoffset() == timedelta(0))
    return point


def read(s3, target, key):
    # Always read the current object. A historical pin can hide replacement.
    obj = s3.get_object(**target, Key=key, ChecksumMode="ENABLED")
    with obj["Body"] as stream:
        raw = stream.read(LIMIT + 1)
    version = obj["VersionId"]
    require(isinstance(version, str) and version not in ("", "null"))
    require(obj["ServerSideEncryption"] == "AES256")
    require(0 < len(raw) == obj["ContentLength"] <= LIMIT)
    require(obj["ChecksumSHA256"] == checksum(raw))
    value = json.loads(raw, object_pairs_hook=unique)
    require(isinstance(value, dict))
    return value, version, obj["LastModified"]


def latest(s3, target, key, version, published):
    # Verify both the independently observed version and the monitor's selection.
    prefix = key.split("/")[0] + "/"
    listing = s3.list_objects_v2(**target, Prefix=prefix)
    require(listing["IsTruncated"] is False)
    rows = listing["Contents"]
    newest = max(row["LastModified"] for row in rows)
    require([row["Key"] for row in rows if row["LastModified"] == newest] == [key])
    data, actual, modified = read(s3, target, key)
    require(actual == version and newest == modified <= published)
    require(instant(data["created"]).replace(microsecond=0) <= modified)
    return data


def verify_copy(s3, target, proof, versions, published, now):
    run = proof["run"]
    require(re.fullmatch(RUN, run))
    key = f"archives/{run}.dump"
    receipt = latest(
        s3, target, f"receipts/{run}.json", proof["receipt_version"], published
    )
    require(
        receipt.keys()
        == {
            "run",
            "created",
            "database",
            "key",
            "version",
            "checksum",
            "bytes",
            "postgres",
            "tables",
            "migrations",
            "counts",
        }
    )
    require(
        receipt["run"] == run
        and receipt["key"] == key
        and receipt["database"] == proof["database"]
    )
    require(type(receipt["bytes"]) is int and receipt["bytes"] > 0)
    require(type(receipt["postgres"]) is int and receipt["postgres"] == 17)
    require(re.fullmatch(HEX, receipt["counts"]))
    require(
        inventory_matches(receipt["tables"], r"\w+")
        and REQUIRED.issubset(receipt["tables"])
    )
    require(inventory_matches(receipt["migrations"], r"[0-9]{4}_\w+"))
    require(len(base64.b64decode(receipt["checksum"], validate=True)) == 32)
    created = instant(receipt["created"])
    version = receipt["version"]
    ref = version_reference(target["Bucket"], key, version)
    require(versions[ref] == ("current", created))
    info = s3.head_object(**target, Key=key, VersionId=version, ChecksumMode="ENABLED")
    require(info["VersionId"] == version and info["ServerSideEncryption"] == "AES256")
    require(
        info["ChecksumSHA256"] == receipt["checksum"]
        and info["ContentLength"] == receipt["bytes"]
    )
    require(created.replace(microsecond=0) <= info["LastModified"] <= published)
    require(now - info["LastModified"] < timedelta(hours=26))
    return receipt


def check_alarm(cw, data, account, now):
    name, topic = data["alarm"], data["topic"]
    require(re.fullmatch("[a-zA-Z0-9_-]{1,255}", name))
    require(
        re.fullmatch(
            f"arn:aws:sns:eu-central-1:{account}:[a-zA-Z0-9_-]{{1,256}}", topic
        )
    )
    response = cw.describe_alarms(AlarmNames=[name])
    require(not response.get("NextToken"))
    (alarm,) = response["MetricAlarms"]
    metric = dict(Namespace="TeaTaster/Recovery", MetricName="Fresh", Dimensions=[])
    expected = dict(
        **metric,
        AlarmName=name,
        AlarmArn=f"arn:aws:cloudwatch:eu-central-1:{account}:alarm:{name}",
        AlarmActions=[topic],
        StateValue="OK",
        Statistic="Minimum",
        Period=7200,
        EvaluationPeriods=1,
        ComparisonOperator="LessThanThreshold",
        Threshold=1,
        TreatMissingData="breaching",
    )
    require(alarm["ActionsEnabled"] is True)
    require(all(alarm[k] == v for k, v in expected.items()))
    require(not alarm.get("Metrics") and alarm.get("DatapointsToAlarm", 1) == 1)
    require(alarm.get("Unit", "None") == "None" and not alarm.get("ExtendedStatistic"))
    # A cached OK state alone cannot establish that the monitor still reports.
    window = timedelta(hours=2)
    # CloudWatch rounds the start down. Request only complete in-window minutes
    # and the current minute, so a healthy two-hour-old point cannot pass.
    start = (now - window).replace(second=0, microsecond=0) + timedelta(minutes=1)
    points = cw.get_metric_statistics(
        **metric,
        StartTime=start,
        EndTime=now,
        Period=60,
        Statistics=["Minimum", "Maximum"],
    )["Datapoints"]
    require(points)
    for point in points:
        require(start <= point["Timestamp"] <= now)
        require(
            all(type(point[field]) in (int, float) for field in ("Minimum", "Maximum"))
        )
        require(point["Minimum"] == point["Maximum"] == 1)


def evidence(record, operation, subject, s3, account, now, window=None):
    data = record["data"]
    candidate = operation == "recovery"
    extra = {"alarm", "topic"} if candidate else set()
    require(data.keys() == {"database", "bucket"} | extra)
    require(record["operation"] == operation and re.fullmatch(HEX, data["database"]))
    require(re.fullmatch("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", data["bucket"]))
    require(re.fullmatch("[0-9]{12}", account))
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", record["service"]))
    target = dict(Bucket=data["bucket"], ExpectedBucketOwner=account)
    path = f"release-verification/{record['service']}/{operation}/{subject}.json"
    proof, version, published = read(s3, target, path)
    require(
        record["observed"]
        <= published.timestamp()
        <= now.timestamp()
        < record["expires"]
    )
    require(now - published < timedelta(minutes=25))
    binding = {
        key: record[key]
        for key in ("service", "revision", "configuration", "operation")
    }
    binding.update(subject=subject, database=data["database"])
    fields = {"run", "receipt_version", "retained"}
    if candidate:
        fields.update({"drill_key", "drill_version", "image"})
    require(proof.keys() == binding.keys() | fields)
    require(all(proof[key] == value for key, value in binding.items()))
    retained = {}
    for ref, entry in proof["retained"].items():
        require(isinstance(entry, list))
        kind, created = entry
        retained[ref] = kind, instant(created)
    versions = archive_inventory(s3, data["bucket"], account, now, retained)
    require(all(now - created < timedelta(days=29) for _, created in versions.values()))
    receipt = verify_copy(s3, target, proof, versions, published, now)
    age = now - instant(receipt["created"])
    require(
        timedelta()
        <= age
        < (timedelta(hours=26) if candidate else timedelta(minutes=25))
    )
    if candidate:
        require(re.fullmatch(f"drills/{RUN}\\.json", proof["drill_key"]))
        drill = latest(
            s3, target, proof["drill_key"], proof["drill_version"], published
        )
        require(
            verified_drill(drill, data["database"], now)
            and drill["image"] == proof["image"]
        )
        if window is not None:
            require(set(window) == {"prepared", "decision"})
            require(drill["run"] == receipt["run"])
            require(
                instant(window["prepared"])
                < instant(receipt["created"])
                <= instant(drill["verified_at"])
                <= instant(drill["created"])
                <= published
                < instant(window["decision"])
                <= now
            )
    # A replacement or revocation during verification invalidates the outcome.
    require(read(s3, target, path)[1] == version)
    return receipt


def recovery(record, args, client, account):
    try:
        subject, window = args
        require(isinstance(window, dict) and bool(window))
        if window == {"mode": "standard"}:
            window = None
        require(re.fullmatch(HEX, subject))
        now = datetime.fromtimestamp(time.time(), timezone.utc)
        check_alarm(client("cloudwatch"), record["data"], account, now)
        if window == {"mode": "monitor"}:
            require(subject == record["data"]["database"])
            # Only a full recovery check may return the boolean True.
            return {"monitor": subject}
        evidence(record, "recovery", subject, client("s3"), account, now, window)
        return True
    except Exception:
        raise ValueError("Unverified recovery") from None


def verify_backup(record, args, client, account):
    try:
        (supplied,) = args
        decision = supplied["decision"]
        require(re.fullmatch("[1-9][0-9]*", decision))
        now = datetime.fromtimestamp(time.time(), timezone.utc)
        receipt = evidence(
            record, "verify_backup", decision, client("s3"), account, now
        )
        # Compare JSON types strictly. Python equality equates true, 1 and 1.0.
        require(
            json.dumps(supplied, allow_nan=False, sort_keys=True)
            == json.dumps(
                dict(receipt, decision=decision), allow_nan=False, sort_keys=True
            )
        )
        return True
    except Exception:
        raise ValueError("Unverified recovery") from None
