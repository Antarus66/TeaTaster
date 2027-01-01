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
    return plan


def launch(*, s3, ec2, plan, digest, bucket, ready_key, claim_prefix, clock, readback):
    """Launch once after independent watchdog and live context checks.

    Clients must be configured by the protected runtime with verified endpoints,
    scoped identity, bounded timeouts and SDK retries disabled.
    """
    try:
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
        return instance["InstanceId"]
    except Exception:
        raise Unconfirmed("Worker launch unconfirmed; retain lock and reconcile") from None
