"""Verify independent worker cleanup evidence; never alter a release lock."""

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


def capture(*, s3, ec2, sts, account, plan_pin, bucket, clock, readback, policy_check):
    """Independent observer snapshots a terminated host's remaining attachments.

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
            type(access_deadline) is int and access_deadline >= plan["issued"]
        )
        row = worker_lifecycle._instances(ec2, plan)
        relay.require(row and row["State"]["Name"] == "terminated")
        (disk,) = row["BlockDeviceMappings"]
        (interface,) = row["NetworkInterfaces"]
        volume = disk["Ebs"]["VolumeId"]
        eni = interface["NetworkInterfaceId"]
        relay.require(re.fullmatch(r"vol-[a-f0-9]{17}", volume))
        relay.require(re.fullmatch(r"eni-[a-f0-9]{17}", eni))
        observed = clock()
        relay.require(type(observed) in (float, int) and observed >= plan["issued"])
        inventory = dict(
            plan=digest,
            instance=row["InstanceId"],
            volumes=[volume],
            interfaces=[eni],
            credentials_expire=access_deadline,
            complete=True,
        )
        worker_lifecycle._active(s3, target, plan, readback, digest)
        relay.create(s3, target, prefix + "inventory.json", inventory)
        saved, version = relay.load(s3, target, prefix + "inventory.json")
        relay.require(saved == inventory and version not in ("", "null"))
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
                "credentials_expire",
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
            type(inventory["credentials_expire"]) is int
            and clock() >= inventory["credentials_expire"] >= plan["issued"]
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
            and volumes
            and interfaces
        )
        relay.require(
            len(volumes) == len(set(volumes))
            and len(interfaces) == len(set(interfaces))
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
