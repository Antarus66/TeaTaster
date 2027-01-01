"""One disposable instance per independently approved worker plan.

Only a protected runtime supplies settings and clients. Never pass an event
through to these entry points. Neither principal can clear the release lock.
"""

import re

if __package__:
    from . import relay
else:
    import relay


class Unconfirmed(RuntimeError):
    """Keep the lock and reconcile. An uncertain launch cannot be retried."""


def _client(client, service):
    meta = client.meta
    relay.require(meta.region_name == "eu-central-1")
    relay.require(meta.endpoint_url == f"https://{service}.eu-central-1.amazonaws.com")
    config = meta.config
    relay.require(config.ignore_configured_endpoint_urls is True)
    relay.require(config.retries.get("total_max_attempts") == 1)
    relay.require(0 < config.connect_timeout <= 2 and 0 < config.read_timeout <= 3)


def _template(ec2, plan):
    response = ec2.describe_launch_template_versions(
        LaunchTemplateId=plan["template"], Versions=[plan["version"]]
    )
    relay.require(not response.get("NextToken"))
    (row,) = response["LaunchTemplateVersions"]
    relay.require(row["LaunchTemplateId"] == plan["template"])
    relay.require(str(row["VersionNumber"]) == plan["version"])
    data = row["LaunchTemplateData"]
    relay.require(relay.digest(data) == plan["template_sha256"])
    relay.require(re.fullmatch("ami-[a-f0-9]{17}", data["ImageId"]))
    relay.require(data["MetadataOptions"]["HttpTokens"] == "required")
    relay.require(data["InstanceInitiatedShutdownBehavior"] == "terminate")
    relay.require(not data.get("DisableApiTermination") and not data.get("KeyName"))
    (interface,) = data["NetworkInterfaces"]
    relay.require(interface["AssociatePublicIpAddress"] is False)
    relay.require(interface["DeleteOnTermination"] is True)
    relay.require(interface["SubnetId"] and interface["Groups"])
    relay.require(not any("Ipv6" in key for key in interface))
    (disk,) = data["BlockDeviceMappings"]
    relay.require(
        disk["Ebs"]["DeleteOnTermination"] is True and disk["Ebs"]["Encrypted"] is True
    )
    relay.require(
        data["IamInstanceProfile"]["Arn"]
        == (
            f"arn:aws:iam::{plan['account']}:instance-profile/tea-worker-{plan['operation']}-{plan['token']}"
        )
    )


def _prepare(s3, ec2, sts, account, plan_pin, bucket, role):
    for service, client in (("s3", s3), ("ec2", ec2), ("sts", sts)):
        _client(client, service)
    relay.require(re.fullmatch("[0-9]{12}", account))
    identity = sts.get_caller_identity()
    relay.require(identity["Account"] == account)
    relay.require(
        re.fullmatch(
            f"arn:aws:sts::{account}:assumed-role/tea-worker-{role}/"
            + r"[A-Za-z0-9_+=,.@-]{2,64}",
            identity["Arn"],
        )
    )
    key, version, digest = plan_pin
    target = dict(Bucket=bucket, ExpectedBucketOwner=account)
    plan, actual = relay.load(s3, target, key)
    relay.require(actual == version and relay.digest(plan) == digest)
    relay.require(
        set(plan)
        == {
            "account",
            "service",
            "run",
            "operation",
            "token",
            "template",
            "version",
            "template_sha256",
            "issued",
            "expires",
            "revision",
            "lock_version",
            "decision_version",
        }
    )
    relay.require(
        plan["account"] == account
        and re.fullmatch("[a-z][a-z0-9-]{0,50}", plan["service"])
    )
    relay.require(re.fullmatch("[1-9][0-9]{0,19}", plan["run"]))
    relay.require(plan["operation"] in relay.METHODS | {"registration"})
    relay.require(re.fullmatch("[0-9a-f]{32}", plan["token"]))
    relay.require(re.fullmatch("[0-9a-f]{40}", plan["revision"]))
    relay.require(re.fullmatch("lt-[0-9a-f]{17}", plan["template"]))
    relay.require(re.fullmatch("[1-9][0-9]*", plan["version"]))
    relay.require(type(plan["issued"]) is int and type(plan["expires"]) is int)
    limit = 600 if plan["operation"] == "registration" else relay.LIFETIME
    relay.require(0 < plan["expires"] - plan["issued"] <= limit)
    prefix = f"workers/{plan['service']}/{plan['run']}/{plan['operation']}/"
    relay.require(key == prefix + "plan.json")
    _template(ec2, plan)
    return plan, digest, target, prefix


def _active(s3, target, plan, readback, digest):
    base = f"releases/{plan['service']}/"
    state, lock = relay.load(s3, target, base + "state.json")
    run = plan["run"]
    relay.require(
        lock == plan["lock_version"]
        and state["mode"] == "locked"
        and state["run"] == run
    )
    relay.require(state.get("decision", run) == run)
    decision, version = relay.load(s3, target, base + "decisions/" + run + ".json")
    relay.require(version == plan["decision_version"] and decision["run"] == run)
    relay.require(decision["action"] == "prepare" and decision["owner"] == "7629380")
    relay.require(decision["revision"] == plan["revision"])
    relay.require(readback(plan, digest) is True)


def _instances(ec2, plan):
    result = ec2.describe_instances(
        Filters=[{"Name": "client-token", "Values": [plan["token"]]}]
    )
    relay.require(not result.get("NextToken"))
    if not result["Reservations"]:
        return None
    (reservation,) = result["Reservations"]
    relay.require(reservation["OwnerId"] == plan["account"])
    (row,) = reservation["Instances"]
    relay.require(re.fullmatch("i-[a-f0-9]{17}", row["InstanceId"]))
    relay.require(row["ClientToken"] == plan["token"])
    tags = {tag["Key"]: tag["Value"] for tag in row["Tags"]}
    relay.require(len(tags) == len(row["Tags"]))
    expected = _tags(plan) | {
        "aws:ec2launchtemplate:id": plan["template"],
        "aws:ec2launchtemplate:version": plan["version"],
    }
    relay.require(all(tags.get(k) == v for k, v in expected.items()))
    return row


def _tags(plan):
    return {
        "TeaService": plan["service"],
        "TeaRun": plan["run"],
        "TeaOperation": plan["operation"],
    }


def launch(*, s3, ec2, sts, account, plan_pin, bucket, clock, readback, policy_check):
    """A consumed claim survives a lost response and all subsequent failures."""
    try:
        plan, digest, target, prefix = _prepare(
            s3, ec2, sts, account, plan_pin, bucket, "supervisor"
        )

        def verify():
            _active(s3, target, plan, readback, digest)
            deadline = policy_check(plan)
            relay.require(type(deadline) is int and deadline == plan["expires"])
            ready, version = relay.load(s3, target, prefix + "ready.json")
            relay.require(ready == {"plan": digest} and _instances(ec2, plan) is None)
            relay.require(plan["issued"] <= clock() < plan["expires"] - 15)
            return version

        ready = verify()
        relay.create(
            s3, target, prefix + "claim.json", {"plan": digest, "ready": ready}
        )
        relay.require(verify() == ready)
        response = ec2.run_instances(
            LaunchTemplate={
                "LaunchTemplateId": plan["template"],
                "Version": plan["version"],
            },
            MinCount=1,
            MaxCount=1,
            ClientToken=plan["token"],
            TagSpecifications=[
                {
                    "ResourceType": "instance",
                    "Tags": [{"Key": k, "Value": v} for k, v in _tags(plan).items()],
                }
            ],
        )
        relay.require(response["OwnerId"] == account)
        (instance,) = response["Instances"]
        actual = _instances(ec2, plan)
        relay.require(
            actual["InstanceId"] == instance["InstanceId"]
            and actual["State"]["Name"] in ("pending", "running")
        )
        relay.require(
            not actual.get("PublicIpAddress")
            and not actual.get("PublicDnsName")
            and not actual.get("Ipv6Address")
        )
        relay.require(actual["MetadataOptions"]["HttpTokens"] == "required")
        relay.require(clock() < plan["expires"])
        return actual["InstanceId"]
    except Exception:
        raise Unconfirmed("Launch unconfirmed. Retain the lock.") from None


def watchdog(
    *, s3, ec2, sts, account, plan_pin, bucket, clock, remaining, wait, readback
):
    """Independently terminate even after the decision expires or a lock changes."""
    try:
        plan, digest, target, prefix = _prepare(
            s3, ec2, sts, account, plan_pin, bucket, "watchdog"
        )
        _active(s3, target, plan, readback, digest)
        relay.require(_instances(ec2, plan) is None)
        relay.require(plan["issued"] <= clock() < plan["expires"] - 15)
        relay.require(remaining() > (plan["expires"] - clock() + 130) * 1000)
        # A failed response may still have made the ready marker visible.
        try:
            relay.create(s3, target, prefix + "ready.json", {"plan": digest})
        except Exception:
            pass
        while clock() < plan["expires"] and remaining() > 125000:
            wait(max(0, min(2, plan["expires"] - clock())))
        instance_id = None
        attempted = False
        for _ in range(60):
            if remaining() < 6000:
                break
            try:
                row = _instances(ec2, plan)
            except Exception:
                row = None
            if row:
                instance_id = instance_id or row["InstanceId"]
                relay.require(instance_id == row["InstanceId"])
                if row["State"]["Name"] == "terminated":
                    receipt = dict(
                        instance=instance_id, plan=digest, state="terminated"
                    )
                    relay.create(s3, target, prefix + "termination.json", receipt)
                    saved, version = relay.load(s3, target, prefix + "termination.json")
                    relay.require(saved == receipt and version not in ("", "null"))
                    return dict(
                        receipt=receipt, version=version, sha256=relay.digest(receipt)
                    )
                if not attempted:
                    attempted = True
                    try:
                        ec2.terminate_instances(InstanceIds=[instance_id])
                    except Exception:
                        pass
            wait(2)
        raise ValueError("Missing termination proof")
    except Exception:
        raise Unconfirmed("Teardown unconfirmed. Retain the lock.") from None


def confirm_cleanup(*, receipt, plan, ec2, check_resources):
    try:
        _client(ec2, "ec2")
        row = _instances(ec2, plan)
        relay.require(row["State"]["Name"] == "terminated")
        relay.require(
            receipt
            == dict(
                instance=row["InstanceId"], plan=relay.digest(plan), state="terminated"
            )
        )
        relay.require(check_resources(plan, row["InstanceId"]) is True)
        return True
    except Exception:
        raise Unconfirmed("Cleanup unconfirmed. Retain the lock.") from None
