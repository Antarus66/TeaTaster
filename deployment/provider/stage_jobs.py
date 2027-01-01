"""Install missing unbound operations only. Never publish or grant access."""

import argparse
from base64 import b64encode
from hashlib import sha256
import re
import sys
import time

if __package__:
    from .tea_host.operations import targets
else:
    from operations import targets

REGION = "eu-central-1"


def check(ok):
    if not ok:
        raise ValueError("Unexpected installation state")


def verify_roles(iam, account):
    # Check every source against the exact controller side. Read inline and
    # attached policy statements, including the default version of each split.
    found = {}
    prefix = f"arn:aws:ssm:{REGION}:{account}:parameter/teawheel/jobs/"
    functions = f"arn:aws:lambda:{REGION}:{account}:function:"
    for role in sorted({entry[3] for entry in targets()}):
        name = dict(RoleName=role)
        actual = iam.get_role(**name)["Role"]
        check(actual["Arn"] == f"arn:aws:iam::{account}:role/{role}")
        inline = iam.list_role_policies(**name)
        attached = iam.list_attached_role_policies(**name)
        check(not inline.get("IsTruncated") and not attached.get("IsTruncated"))
        docs = [
            iam.get_role_policy(**name, PolicyName=key)["PolicyDocument"]
            for key in inline["PolicyNames"]
        ]
        for item in attached["AttachedPolicies"]:
            arn = item["PolicyArn"]
            check(arn.startswith(f"arn:aws:iam::{account}:policy/"))
            version = iam.get_policy(PolicyArn=arn)["Policy"]["DefaultVersionId"]
            response = iam.get_policy_version(PolicyArn=arn, VersionId=version)
            docs.append(response["PolicyVersion"]["Document"])
        for doc in docs:
            for rule in doc["Statement"]:
                if rule["Effect"] != "Allow":
                    continue
                actions = rule["Action"]
                actions = [actions] if isinstance(actions, str) else actions
                check(not any("*" in action for action in actions))
                if "ssm:GetParameter" not in actions:
                    continue
                resource = rule["Resource"]
                check(isinstance(resource, str))
                if resource.startswith(prefix):
                    fn = rule["Condition"]["ArnEquals"]["lambda:SourceFunctionArn"]
                    check(fn.startswith(functions) and fn not in found)
                    found[fn] = (role, resource)
    check(
        found
        == {functions + n: (role, prefix + path) for _, _, n, role, path in targets()}
    )


def stage(client, account, sdk, code, digest, *, apply=False):
    check(re.fullmatch("[0-9]{12}", account))
    check(
        re.fullmatch(
            f"arn:aws:lambda:{REGION}:{account}:layer:tea-release-sdk:[1-9][0-9]*", sdk
        )
    )
    check(sha256(code).hexdigest() == digest)
    check(client("sts").get_caller_identity()["Account"] == account)
    verify_roles(client("iam"), account)
    lam = client("lambda")
    layer = lam.get_layer_version_by_arn(Arn=sdk)
    check(layer["LayerVersionArn"] == sdk)
    active = {}
    for page in lam.get_paginator("list_functions").paginate():
        for fn in page["Functions"]:
            active[fn["FunctionName"]] = fn
    expected = b64encode(bytes.fromhex(digest)).decode()
    missing = []

    def config(name, role):
        return dict(
            FunctionName=name,
            Role=f"arn:aws:iam::{account}:role/{role}",
            Handler="job.handler",
            Runtime="python3.12",
            Timeout=18,
            MemorySize=256,
            Architectures=["x86_64"],
        )

    def verify(settings, fn):
        check(all(fn[k] == v for k, v in settings.items()))
        check(fn["Version"] == "$LATEST" and fn["CodeSha256"] == expected)
        check([layer["Arn"] for layer in fn["Layers"]] == [sdk])
        check(
            fn.get("Environment", {}) in ({}, {"Variables": {}})
            and not fn.get("VpcConfig", {}).get("VpcId")
        )
        check(
            fn["State"] == "Active"
            and fn.get("LastUpdateStatus", "Successful") == "Successful"
        )
        versions = lam.list_versions_by_function(FunctionName=settings["FunctionName"])
        check(not versions.get("NextMarker"))
        check([v["Version"] for v in versions["Versions"]] == ["$LATEST"])

    for controller, _, name, role, _ in targets():
        check(sdk in [i["Arn"] for i in active[controller]["Layers"]])
        settings = config(name, role)
        if name in active:
            verify(settings, lam.get_function_configuration(FunctionName=name))
        else:
            missing.append(settings)
    print("Validated operation map. Missing functions", len(missing), flush=True)
    if not apply:
        return
    for settings in missing:
        row = lam.create_function(
            **settings, Code={"ZipFile": code}, Layers=[sdk], Publish=False
        )
        check(row["CodeSha256"] == expected and row["Version"] == "$LATEST")
    for settings in missing:
        for attempt in range(31):
            fn = lam.get_function_configuration(FunctionName=settings["FunctionName"])
            if fn["State"] != "Pending":
                break
            time.sleep(1)
        verify(settings, fn)
    print("All unbound functions verified. No versions or triggers published.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--account", required=True)
    parser.add_argument("--sdk", required=True)
    parser.add_argument("--sha256", required=True)
    parser.add_argument("--create-missing", action="store_true")
    args = parser.parse_args()
    try:
        import boto3
        from botocore.config import Config
        from zipfile import ZipFile

        with ZipFile(sys.argv[0]) as package:
            code = package.read("job.zip")
        config = Config(
            connect_timeout=3,
            read_timeout=20,
            retries={"total_max_attempts": 1},
            ignore_configured_endpoint_urls=True,
        )

        def client(name):
            return boto3.client(name, region_name=REGION, config=config)

        stage(
            client, args.account, args.sdk, code, args.sha256, apply=args.create_missing
        )
    except Exception as error:
        print(
            "Installation blocked",
            type(error).__name__,
            getattr(error, "response", {}).get("Error", {}).get("Code", ""),
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
