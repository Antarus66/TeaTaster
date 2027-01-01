"""Verify independent worker cleanup evidence; never alter a release lock."""

from datetime import datetime, timezone
import re

if __package__:
    from . import relay, worker_lifecycle
else:
    import relay
    import worker_lifecycle


def _absent(call, code):
    """Only a specific provider not-found response proves resource absence."""
    try:
        call()
    except Exception as exc:
        response = getattr(exc, "response", None)
        relay.require(isinstance(response, dict))
        relay.require(response.get("Error", {}).get("Code") == code)
        return
    raise ValueError("Resource still exists")


def profile(plan):
    return f"tea-worker-{plan['operation']}-{plan['token']}"


def deadline(iam, plan, expected):
    """Check the single-use profile and its independently pinned, expiring grants."""
    name = profile(plan)
    root = f"arn:aws:iam::{plan['account']}:"
    identity = iam.get_instance_profile(InstanceProfileName=name)["InstanceProfile"]
    relay.require(identity["Arn"] == root + "instance-profile/" + name)
    (role,) = identity["Roles"]
    relay.require(role["Arn"] == root + "role/" + name)
    relay.require(
        role["AssumeRolePolicyDocument"]
        == dict(
            Version="2012-10-17",
            Statement=[
                dict(
                    Effect="Allow",
                    Principal=dict(Service="ec2.amazonaws.com"),
                    Action="sts:AssumeRole",
                )
            ],
        )
    )
    inline = iam.list_role_policies(RoleName=name)
    managed = iam.list_attached_role_policies(RoleName=name)
    relay.require(not inline["IsTruncated"] and not managed["IsTruncated"])
    relay.require(
        not managed["AttachedPolicies"] and inline["PolicyNames"] == ["SingleRun"]
    )
    policy = iam.get_role_policy(RoleName=name, PolicyName="SingleRun")[
        "PolicyDocument"
    ]
    relay.require(relay.digest(policy) == expected)
    cutoff = datetime.fromtimestamp(plan["expires"], timezone.utc).strftime(
        "%Y-%m-%dT%H:%M:%SZ"
    )
    statements = policy["Statement"]
    relay.require(
        dict(
            Effect="Deny",
            Action="*",
            Resource="*",
            Condition=dict(DateGreaterThanEquals={"aws:CurrentTime": cutoff}),
        )
        in statements
    )
    relay.require(
        dict(Effect="Deny", Action=["ec2:*", "iam:*", "sts:*"], Resource="*")
        in statements
    )
    return plan["expires"]


def capture(*, s3, ec2, sts, account, plan_pin, bucket, clock, readback, policy_check):
    """Independent observer records the running instance before teardown.

    policy_check must independently verify denied resource attachment and
    role chaining and return the enforced credential access deadline. This
    must come from an independently checked policy, not the instance.
    """
    try:
        plan, digest, target, prefix = worker_lifecycle._prepare(
            s3, ec2, sts, account, plan_pin, bucket, "inventory"
        )
        worker_lifecycle._active(s3, target, plan, readback, digest)
        access_deadline = policy_check(plan)
        relay.require(
            type(access_deadline) is int and access_deadline == plan["expires"]
        )
        row = worker_lifecycle._instances(ec2, plan)
        relay.require(row and row["State"]["Name"] == "running")
        (disk,) = row["BlockDeviceMappings"]
        (interface,) = row["NetworkInterfaces"]
        relay.require(
            row["IamInstanceProfile"]["Arn"]
            == f"arn:aws:iam::{account}:instance-profile/{profile(plan)}"
        )
        relay.require(
            disk["Ebs"]["DeleteOnTermination"] is True
            and disk["Ebs"]["Status"] == "attached"
        )
        relay.require(interface["Attachment"]["DeleteOnTermination"] is True)
        relay.require(
            interface["Attachment"]["DeviceIndex"] == 0
            and interface["Attachment"]["Status"] == "attached"
        )
        volume = disk["Ebs"]["VolumeId"]
        eni = interface["NetworkInterfaceId"]
        relay.require(re.fullmatch(r"vol-[a-f0-9]{17}", volume))
        relay.require(re.fullmatch(r"eni-[a-f0-9]{17}", eni))
        observed = clock()
        relay.require(
            type(observed) in (float, int)
            and plan["issued"] <= observed < plan["expires"]
        )
        inventory = dict(
            plan=digest,
            instance=row["InstanceId"],
            volumes=[volume],
            interfaces=[eni],
            access_deadline=access_deadline,
            complete=True,
        )
        worker_lifecycle._active(s3, target, plan, readback, digest)
        created = relay.create(s3, target, prefix + "inventory.json", inventory)
        saved, version = relay.load(s3, target, prefix + "inventory.json")
        relay.require(saved == inventory and version == created)
        return {"version": version, "sha256": relay.digest(inventory)}
    except Exception:
        raise worker_lifecycle.Unconfirmed(
            "Inventory unconfirmed. Retain the lock."
        ) from None


def verify(
    *,
    s3,
    ec2,
    sts,
    account,
    plan_pin,
    bucket,
    inventory_pin,
    receipt_pin,
    policy_check,
    clock,
    readback,
):
    """Read independently issued pinned evidence and check live AWS resource absence.

    Setup must exclusively grant evidence creation to an independent observer,
    never the worker or launcher. The pinned evidence is not an event argument.
    """
    try:
        plan, digest, target, prefix = worker_lifecycle._prepare(
            s3, ec2, sts, account, plan_pin, bucket, "cleanup"
        )
        worker_lifecycle._active(s3, target, plan, readback, digest)
        inventory_key, inventory_version, inventory_hash = inventory_pin
        receipt_key, receipt_version, receipt_hash = receipt_pin
        relay.require(inventory_key == prefix + "inventory.json")
        relay.require(receipt_key == prefix + "termination.json")
        inventory, version = relay.load(s3, target, inventory_key)
        relay.require(
            version == inventory_version and relay.digest(inventory) == inventory_hash
        )
        receipt, version = relay.load(s3, target, receipt_key)
        relay.require(
            version == receipt_version and relay.digest(receipt) == receipt_hash
        )
        relay.require(
            set(inventory)
            == {
                "plan",
                "instance",
                "volumes",
                "interfaces",
                "access_deadline",
                "complete",
            }
        )
        relay.require(inventory["plan"] == digest and inventory["complete"] is True)
        instance = inventory["instance"]
        relay.require(re.fullmatch(r"i-[a-f0-9]{17}", instance))
        relay.require(
            receipt == {"plan": digest, "instance": instance, "state": "terminated"}
        )
        relay.require(
            type(inventory["access_deadline"]) is int
            and clock()
            >= inventory["access_deadline"]
            == plan["expires"]
            == policy_check(plan)
        )
        row = worker_lifecycle._instances(ec2, plan)
        relay.require(
            row
            and row["InstanceId"] == instance
            and row["State"]["Name"] == "terminated"
        )
        volumes, interfaces = inventory["volumes"], inventory["interfaces"]
        relay.require(
            type(volumes) is list
            and type(interfaces) is list
            and len(volumes) == len(interfaces) == 1
        )
        for volume in volumes:
            relay.require(re.fullmatch(r"vol-[a-f0-9]{17}", volume))
            _absent(
                lambda: ec2.describe_volumes(VolumeIds=[volume]),
                "InvalidVolume.NotFound",
            )
        for interface in interfaces:
            relay.require(re.fullmatch(r"eni-[a-f0-9]{17}", interface))
            _absent(
                lambda: ec2.describe_network_interfaces(
                    NetworkInterfaceIds=[interface]
                ),
                "InvalidNetworkInterfaceID.NotFound",
            )
        worker_lifecycle._active(s3, target, plan, readback, digest)
        return {"plan": digest, "instance": instance, "cleanup": "verified"}
    except Exception:
        raise worker_lifecycle.Unconfirmed(
            "Cleanup unconfirmed. Retain the lock."
        ) from None
