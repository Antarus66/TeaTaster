"""Read-only inventory of release bindings. Never invoke, decrypt or install."""

import argparse
from base64 import b64encode
from collections import defaultdict
from io import BytesIO
import json
from pathlib import Path
import re
import sys
import time
from zipfile import ZipFile, ZipInfo

from authority import release_role
from journal import unique

if __package__:
    from . import numbered, stage_jobs
else:
    import numbered
    import stage_jobs

REGION = stage_jobs.REGION
SIDES = numbered.CONTROLLER_JOBS
JOBS = list(numbered.targets())
ROLES = {s: s + "-execution" for s in SIDES} | {
    name: role for _, _, name, role, _ in JOBS
}


def checksum(value):
    numbered.require(re.fullmatch("[a-f0-9]{64}", value))
    return b64encode(bytes.fromhex(value)).decode()


def package_hashes(manifest):
    numbered.require(manifest["tracked_and_untracked_clean"] is True)
    numbered.require(re.fullmatch("[a-f0-9]{40}", manifest["revision"]))
    return {
        "controller": checksum(manifest["controller_sha256"]),
        "job": checksum(manifest["packages"]["job"]["sha256"]),
        "provider": checksum(manifest["packages"]["layer"]["sha256"]),
    }


def bundle(manifest):
    """Build a portable inventory reader without any account settings or pins."""
    from .package import ROOT, build

    package_hashes(manifest)
    selected = {
        key: manifest[key]
        for key in (
            "revision",
            "controller_sha256",
            "tracked_and_untracked_clean",
            "workflow_pins",
        )
    }
    selected["packages"] = {
        name: {"sha256": manifest["packages"][name]["sha256"]}
        for name in ("layer", "job")
    }
    files = {
        "__main__.py": "deployment/provider/binding_inventory.py",
        "authority.py": "deployment/authority.py",
        "journal.py": "deployment/journal.py",
        "numbered.py": "deployment/provider/numbered.py",
        "operations.py": "deployment/provider/tea_host/operations.py",
        "stage_jobs.py": "deployment/provider/stage_jobs.py",
    }
    data = BytesIO(build(ROOT, files)[0])
    with ZipFile(data, "a") as package:
        package.writestr(ZipInfo("manifest.json"), numbered.encode(selected))
    return data.getvalue()


def parameters(ssm):
    """Only request metadata, never SecureString values or ciphertext."""
    result = {}
    for group in ("jobs", "reviews", "profiles"):
        pages = ssm.get_paginator("describe_parameters").paginate(
            ParameterFilters=[
                dict(Key="Name", Option="BeginsWith", Values=[f"/teawheel/{group}/"])
            ]
        )
        for page in pages:
            for row in page["Parameters"]:
                name = row["Name"]
                numbered.require(name not in result)
                result[name] = (row["Type"], row["Version"])
    return result


def simulate(iam, account, role, arns, allowed, source):
    """Check selected numbered targets, unqualified names and other versions."""
    resources = set(arns.values())
    for arn in arns.values():
        base, version = arn.rsplit(":", 1)
        resources.update((base, base + ":" + str(int(version) + 1)))
    options = {}
    if source:
        options["ContextEntries"] = [
            dict(
                ContextKeyName="lambda:SourceFunctionArn",
                ContextKeyType="string",
                ContextKeyValues=[arns[source].rsplit(":", 1)[0]],
            )
        ]
    result = iam.simulate_principal_policy(
        PolicySourceArn=f"arn:aws:iam::{account}:role/{role}",
        ActionNames=["lambda:InvokeFunction"],
        ResourceArns=sorted(resources),
        **options,
    )
    numbered.require(not result.get("IsTruncated"))
    granted = set()
    for row in result["EvaluationResults"]:
        numbered.require(row["EvalActionName"].lower() == "lambda:invokefunction")
        numbered.require(not row.get("MissingContextValues"))
        resource = row["EvalResourceName"]
        resources.remove(resource)
        if row["EvalDecision"] == "allowed":
            granted.add(resource)
        else:
            numbered.require(row["EvalDecision"] in ("explicitDeny", "implicitDeny"))
    numbered.require(not resources)
    return bool(allowed - granted), bool(granted - allowed)


def inventory(
    client, account, service, manifest, sdk_version, sdk_sha256=None, review=None
):
    numbered.require(re.fullmatch("[0-9]{12}", account))
    numbered.require(re.fullmatch("[a-z][a-z0-9-]{0,50}", service))
    hashes = package_hashes(manifest)
    prefix = f"arn:aws:lambda:{REGION}:{account}:"
    sdk = prefix + "layer:tea-release-sdk:" + numbered.number(sdk_version)
    gaps = defaultdict(set)
    if sdk_sha256:
        hashes["sdk"] = checksum(sdk_sha256)
    else:
        gaps["digest_unreviewed"].add("sdk")
    desired = {}
    if review is None:
        gaps["numbered_plan_unreviewed"].add("release")
    else:
        settings = review["settings"]
        numbered.require(
            settings["account"] == account and settings["service"] == service
        )
        numbered.require(settings["revision"] == manifest["revision"])
        numbered.require(settings["workflows"] == manifest["workflow_pins"])
        desired = numbered.plan(settings, review["pins"])
        for name, row in desired.items():
            numbered.require(
                row["code"] == hashes["controller" if name in SIDES else "job"]
            )
    # Before commissioning probe the first possible version, never infer an
    # approved version from an untrusted Lambda setting or account readback.
    arns = {
        name: desired[name]["arn"] if desired else prefix + "function:" + name + ":1"
        for name in ROLES
    }
    numbered.require(client("sts").get_caller_identity()["Account"] == account)
    lam, iam = client("lambda"), client("iam")
    layers = {}
    present = published = 0

    def layer_matches(arn, kind):
        if not re.fullmatch(
            re.escape(prefix) + r"layer:[A-Za-z0-9_-]+:[1-9][0-9]*", arn
        ):
            return False
        if arn not in layers:
            row = lam.get_layer_version_by_arn(Arn=arn)
            numbered.require(row["LayerVersionArn"] == arn)
            layers[arn] = row["Content"]["CodeSha256"]
        return kind not in hashes or layers[arn] == hashes[kind]

    for name, role in ROLES.items():
        try:
            row = lam.get_function_configuration(FunctionName=name)
            present += 1
            base, version = arns[name].rsplit(":", 1)
            controller = name in SIDES
            expected = dict(
                FunctionName=name,
                FunctionArn=base,
                Version="$LATEST",
                State="Active",
                PackageType="Zip",
                Runtime="python3.12",
                Handler="deployment.release_runtime.handler"
                if controller
                else "job.handler",
                Role=f"arn:aws:iam::{account}:role/{role}",
                CodeSha256=hashes["controller" if controller else "job"],
            )
            for field, value in expected.items():
                if row.get(field) != value:
                    gaps[field].add(name)
            if row.get("LastUpdateStatus", "Successful") != "Successful":
                gaps["update_incomplete"].add(name)
            if desired and numbered.runtime(row) != desired[name]["runtime"]:
                gaps["runtime_drift"].add(name)
            env = row.get("Environment", {})
            variables = env.get("Variables", {})
            if (
                "Error" in env
                or not variables
                or (desired and variables != desired[name]["environment"])
            ):
                gaps["configuration"].add(name)
            attached = [i["Arn"] for i in row.get("Layers", [])]
            if (
                len(attached) != (2 if controller else 1)
                or attached[0] != sdk
                or not layer_matches(sdk, "sdk")
                or (controller and not layer_matches(attached[1], "provider"))
            ):
                gaps["layers"].add(name)
            response = lam.list_versions_by_function(FunctionName=name)
            versions = [v["Version"] for v in response["Versions"]]
            numbered.require(not response.get("NextMarker"))
            numbered.require(
                len(set(versions)) == len(versions) and "$LATEST" in versions
            )
            if version not in versions:
                gaps["version_missing"].add(name)
            else:
                published += 1
                if max(int(v) for v in versions if v != "$LATEST") != int(version):
                    gaps["version_superseded"].add(name)
                if desired:
                    bound = lam.get_function_configuration(
                        FunctionName=name, Qualifier=version
                    )
                    try:
                        numbered.verify(bound, name, desired[name], version)
                    except (KeyError, ValueError):
                        gaps["published_drift"].add(name)
        except Exception:
            gaps["lambda_read_failed"].add(name)

    try:
        metadata = parameters(client("ssm"))
        expected = {f"reviews/{service}": "review"}
        expected.update({f"profiles/{s}": s for s in SIDES})
        expected.update({f"jobs/{path}": name for _, _, name, _, path in JOBS})
        for path, label in expected.items():
            row = metadata.get("/teawheel/" + path)
            if row is None:
                gaps["ssm_missing"].add(label)
            elif row[0] != "SecureString" or type(row[1]) is not int or row[1] < 1:
                gaps["ssm_invalid"].add(label)
            elif desired:
                if label == "review":
                    version = review["pins"]["review_version"]
                else:
                    field = (
                        "TEA_PROFILE_VERSION"
                        if label in SIDES
                        else "TEA_JOB_SOURCE_VERSION"
                    )
                    version = int(desired[label]["environment"][field])
                if row[1] != version:
                    gaps["ssm_version"].add(label)
    except Exception:
        gaps["ssm_read_failed"].add("release")

    try:
        stage_jobs.verify_roles(iam, account)
    except Exception:
        gaps["job_source_iam_unverified"].add("jobs")
    for side in SIDES:
        try:
            workflow = iam.get_role(RoleName=side)["Role"]
            if (
                workflow["Arn"] != f"arn:aws:iam::{account}:role/{side}"
                or workflow["AssumeRolePolicyDocument"]
                != release_role(side, arns[side])["trust"]
            ):
                gaps["workflow_trust"].add(side)
        except Exception:
            gaps["iam_read_failed"].add(side)
        jobs = {arns[name] for owner, _, name, _, _ in JOBS if owner == side}
        for role, allowed, source in (
            (side, {arns[side]}, None),
            (ROLES[side], jobs, side),
        ):
            try:
                missing, excess = simulate(iam, account, role, arns, allowed, source)
                if missing:
                    gaps["invoke_missing"].add(role)
                if excess:
                    gaps["invoke_excess"].add(role)
            except Exception:
                gaps["simulation_unverified"].add(role)
    if review and time.time() >= review["pins"]["through"]:
        gaps["expired"].add("release")
    return dict(
        release_authorized=False,
        targets=len(ROLES),
        configurations_read=present,
        numbered_present=published,
        gaps={k: sorted(v) for k, v in gaps.items()},
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--account", required=True)
    parser.add_argument("--service", required=True)
    parser.add_argument("--sdk-version", type=int, required=True)
    parser.add_argument("--sdk-sha256")
    parser.add_argument("--review", type=Path)
    parser.add_argument("--manifest", type=Path)
    args = parser.parse_args()
    try:
        import boto3
        from botocore.config import Config

        if __package__:
            raw = args.manifest.read_bytes()
        else:
            numbered.require(args.manifest is None)
            with ZipFile(sys.argv[0]) as package:
                raw = package.read("manifest.json")
        args.manifest = json.loads(raw, object_pairs_hook=unique)
        if args.review:
            args.review = json.loads(args.review.read_bytes(), object_pairs_hook=unique)
        config = Config(
            retries={"total_max_attempts": 2},
            connect_timeout=3,
            read_timeout=10,
            ignore_configured_endpoint_urls=True,
        )

        def client(name):
            return boto3.client(name, region_name=REGION, config=config)

        result = inventory(client, **vars(args))
    except Exception:
        print("Release inventory unavailable", file=sys.stderr)
        return 2
    print(json.dumps(result, sort_keys=True))
    return int(bool(result["gaps"]))


if __name__ == "__main__":
    raise SystemExit(main())
