"""One-shot launch primitives for independently authorized disposable workers.

This module does not install IAM, establish trusted inputs or arm a watchdog.
Those prerequisites must be supplied by a protected runtime.
"""

import hashlib
import json
import re


class Unconfirmed(RuntimeError):
    """The attempt needs independent reconciliation; never retry the launch."""


def _require(condition):
    if not condition:
        raise ValueError("Invalid protected worker plan")


def read_plan(s3, bucket, key, version, digest):
    """Read exact independently approved bytes; do not use event-supplied pins."""
    _require(version and version != "null" and re.fullmatch(r"[0-9a-f]{64}", digest))
    row = s3.get_object(Bucket=bucket, Key=key, VersionId=version)
    _require(row.get("VersionId") == version and row.get("ServerSideEncryption") == "AES256")
    raw = row["Body"].read(16385)
    _require(len(raw) <= 16384 and hashlib.sha256(raw).hexdigest() == digest)
    def unique(pairs):
        result = {}
        for key, value in pairs:
            _require(key not in result)
            result[key] = value
        return result
    plan = json.loads(raw, object_pairs_hook=unique)
    _require(set(plan) == {"account", "service", "run", "operation", "token", "template", "version", "issued", "expires"})
    _require(re.fullmatch(r"[0-9]{12}", plan["account"]))
    _require(re.fullmatch(r"[a-z][a-z0-9-]{0,50}", plan["service"]))
    _require(re.fullmatch(r"[0-9]{1,30}", plan["run"]))
    _require(plan["operation"] in {"registration", "backup", "empty", "provision", "migrate"})
    _require(re.fullmatch(r"[0-9a-f]{32}", plan["token"]))
    _require(re.fullmatch(r"lt-[0-9a-f]{17}", plan["template"]))
    _require(re.fullmatch(r"[1-9][0-9]*", plan["version"]))
    _require(type(plan["issued"]) is int and type(plan["expires"]) is int and plan["issued"] < plan["expires"])
    _require(plan["expires"] - plan["issued"] <= (600 if plan["operation"] == "registration" else 180))
    return plan


def _client(client, service):
    meta = client.meta
    _require(meta.region_name == "eu-central-1")
    _require(meta.endpoint_url == f"https://{service}.eu-central-1.amazonaws.com")
    config = meta.config
    _require(config.ignore_configured_endpoint_urls is True)
    _require(config.retries.get("total_max_attempts") == 1)
    _require(0 < config.connect_timeout <= 2 and 0 < config.read_timeout <= 3)


def _actor(sts, account, role):
    _client(sts, "sts")
    row = sts.get_caller_identity()
    _require(row["Account"] == account)
    _require(re.fullmatch(r"arn:aws:sts::" + re.escape(account) + r":assumed-role/" + re.escape(role) + r"/[A-Za-z0-9_+=,.@-]{2,64}", row["Arn"]))


def launch(*, s3, ec2, sts, account, role, plan_pin, bucket, ready_key, claim_prefix, clock, readback):
    """Launch once after independent watchdog and live context checks.

    Clients must be configured by the protected runtime with verified endpoints,
    scoped identity, bounded timeouts and SDK retries disabled.
    """
    try:
        _client(s3, "s3")
        _client(ec2, "ec2")
        _actor(sts, account, role)
        key, version, digest = plan_pin
        plan = read_plan(s3, bucket, key, version, digest)
        _require(plan["account"] == account)
        def verify():
            _require(plan["issued"] <= clock() < plan["expires"])
            _require(readback(plan, digest) is True)
            row = s3.get_object(Bucket=bucket, Key=ready_key)
            _require(row.get("ServerSideEncryption") == "AES256")
            raw = row["Body"].read(4097)
            _require(len(raw) <= 4096)
            ready = json.loads(raw)
            _require(ready == {"plan": digest, "service": plan["service"], "run": plan["run"], "operation": plan["operation"], "issued": plan["issued"], "expires": plan["expires"]})
        verify()
        key = f'{claim_prefix}/{plan["service"]}/{plan["run"]}/{plan["operation"]}.json'
        s3.put_object(Bucket=bucket, Key=key, Body=json.dumps({"plan": digest}).encode(), ServerSideEncryption="AES256", IfNoneMatch="*")
        verify()
        tags = [{"Key": k, "Value": v} for k, v in (("TeaService", plan["service"]), ("TeaRun", plan["run"]), ("TeaOperation", plan["operation"]))]
        response = ec2.run_instances(LaunchTemplate={"LaunchTemplateId": plan["template"], "Version": plan["version"]}, MinCount=1, MaxCount=1, ClientToken=plan["token"], TagSpecifications=[{"ResourceType": "instance", "Tags": tags}])
        _require(response.get("OwnerId") == plan["account"] and len(response["Instances"]) == 1)
        instance = response["Instances"][0]
        _require(instance.get("ClientToken") == plan["token"] and re.fullmatch(r"i-[0-9a-f]{17}", instance["InstanceId"]))
        instance_id = instance["InstanceId"]
        _instance(ec2, plan, instance_id)
        return instance_id
    except Exception:
        raise Unconfirmed("Worker launch unconfirmed; retain lock and reconcile") from None


def _instance(ec2, plan, instance_id):
    _require(re.fullmatch(r"i-[0-9a-f]{17}", instance_id))
    response = ec2.describe_instances(InstanceIds=[instance_id])
    _require(not response.get("NextToken") and len(response["Reservations"]) == 1)
    reservation = response["Reservations"][0]
    _require(reservation["OwnerId"] == plan["account"] and len(reservation["Instances"]) == 1)
    row = reservation["Instances"][0]
    _require(row["InstanceId"] == instance_id and row.get("ClientToken") == plan["token"])
    _require(row.get("LaunchTemplate") == {"LaunchTemplateId": plan["template"], "Version": plan["version"]} or (row.get("LaunchTemplate", {}).get("LaunchTemplateId") == plan["template"] and row["LaunchTemplate"].get("Version") == plan["version"]))
    tags = {item["Key"]: item["Value"] for item in row.get("Tags", [])}
    _require(all(tags.get(key) == value for key, value in (("TeaService", plan["service"]), ("TeaRun", plan["run"]), ("TeaOperation", plan["operation"]))))
    _require(not row.get("PublicIpAddress") and not row.get("PublicDnsName"))
    _require(row.get("MetadataOptions", {}).get("HttpTokens") == "required")
    return row


def watchdog(*, s3, ec2, sts, account, role, plan_pin, bucket, ready_key, clock, remaining, wait, readback):
    """Publish readiness and terminate one pinned host; never clear release locks."""
    try:
        _client(s3, "s3")
        _client(ec2, "ec2")
        _actor(sts, account, role)
        key, version, digest = plan_pin
        plan = read_plan(s3, bucket, key, version, digest)
        _require(plan["account"] == account and plan["issued"] <= clock() < plan["expires"] and remaining() > (plan["expires"] - clock() + 120) * 1000)
        _require(readback(plan, digest) is True)
        result = ec2.describe_instances(Filters=[{"Name": "client-token", "Values": [plan["token"]]}])
        _require(not result.get("NextToken") and not result["Reservations"])
        ready = {"plan": digest, "service": plan["service"], "run": plan["run"], "operation": plan["operation"], "issued": plan["issued"], "expires": plan["expires"]}
        s3.put_object(Bucket=bucket, Key=ready_key, Body=json.dumps(ready).encode(), ServerSideEncryption="AES256", IfNoneMatch="*")
        while clock() < plan["expires"]:
            _require(remaining() > 120000)
            wait(min(2, plan["expires"] - clock()))
        result = ec2.describe_instances(Filters=[{"Name": "client-token", "Values": [plan["token"]]}])
        _require(not result.get("NextToken") and len(result["Reservations"]) == 1)
        reservation = result["Reservations"][0]
        _require(reservation["OwnerId"] == account and len(reservation["Instances"]) == 1)
        instance_id = reservation["Instances"][0]["InstanceId"]
        row = _instance(ec2, plan, instance_id)
        if row["State"]["Name"] != "terminated":
            try:
                ec2.terminate_instances(InstanceIds=[instance_id])
            except Exception:
                pass
        deadline = clock() + 120
        while clock() < deadline and remaining() > 5000:
            if _instance(ec2, plan, instance_id)["State"]["Name"] == "terminated":
                return {"instance": instance_id, "plan": digest, "state": "terminated"}
            wait(2)
        raise ValueError("Termination not confirmed")
    except Exception:
        raise Unconfirmed("Worker teardown unconfirmed; retain lock and reconcile") from None


def confirm_cleanup(*, receipt, plan, digest, ec2, check_resources):
    """Independently verify termination and associated resource cleanup."""
    try:
        _client(ec2, "ec2")
        _require(type(receipt) is dict and set(receipt) == {"instance", "plan", "state"})
        _require(receipt["plan"] == digest and receipt["state"] == "terminated")
        _require(_instance(ec2, plan, receipt["instance"])["State"]["Name"] == "terminated")
        _require(check_resources(plan, receipt["instance"]) is True)
        return True
    except Exception:
        raise Unconfirmed("Worker cleanup unconfirmed; retain lock and reconcile") from None
