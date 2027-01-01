"""Probe Lambda source isolation on disposable synthetic resources only."""

import argparse
from base64 import b64decode
import json
import re
import sys
import time
from uuid import uuid4

REGION = "eu-central-1"
SIDES = ("left", "right")
CODE = """import os
import boto3
from botocore.exceptions import ClientError
from botocore.config import Config


def handler(event, context):
    if event != {} or not context.function_version.isdecimal():
        raise ValueError("Invalid probe")
    client = boto3.client("ssm", region_name="eu-central-1",
        config=Config(retries={"total_max_attempts":1},connect_timeout=2,read_timeout=2))
    results = {}
    for side in ("left", "right"):
        name = os.environ["PREFIX"] + side
        try:
            row = client.get_parameter(Name=name)["Parameter"]
        except ClientError as error:
            if error.response["Error"]["Code"] not in ("AccessDenied","AccessDeniedException"):
                raise
            results[side] = "denied"
        else:
            if row["Name"] != name or row["Value"] != side:
                raise ValueError("Wrong parameter")
            results[side] = "read"
    return results
"""


def require(ok):
    if not ok:
        raise ValueError("Unverified synthetic probe")


def template(account, name):
    require(re.fullmatch(r"[0-9]{12}", account))
    require(re.fullmatch(r"tea-check-[a-f0-9]{16}", name))
    prefix = f"/{name}/"
    statements = []
    role = dict(
        AssumeRolePolicyDocument=dict(
            Version="2012-10-17",
            Statement=[
                dict(
                    Effect="Allow",
                    Principal=dict(Service="lambda.amazonaws.com"),
                    Action="sts:AssumeRole",
                )
            ],
        ),
        Policies=[
            dict(
                PolicyName="TwoSyntheticReads",
                PolicyDocument=dict(Version="2012-10-17", Statement=statements),
            )
        ],
    )
    resources = {"Role": dict(Type="AWS::IAM::Role", Properties=role)}
    outputs = {}
    for side in SIDES:
        fn = name + "-" + side
        statements.append(
            dict(
                Effect="Allow",
                Action="ssm:GetParameter",
                Resource=f"arn:aws:ssm:{REGION}:{account}:parameter{prefix}{side}",
                Condition={
                    "ArnEquals": {
                        "lambda:SourceFunctionArn": f"arn:aws:lambda:{REGION}:{account}:function:{fn}"
                    }
                },
            )
        )
        resources[side + "Data"] = dict(
            Type="AWS::SSM::Parameter",
            Properties=dict(
                Name=prefix + side, Type="String", Tier="Standard", Value=side
            ),
        )
        resources[side] = dict(
            Type="AWS::Lambda::Function",
            Properties=dict(
                FunctionName=fn,
                Runtime="python3.12",
                Handler="index.handler",
                Timeout=10,
                Role={"Fn::GetAtt": ["Role", "Arn"]},
                MemorySize=128,
                Code=dict(ZipFile=CODE),
                Environment=dict(Variables=dict(PREFIX=prefix)),
            ),
        )
        resources[side + "Version"] = dict(
            Type="AWS::Lambda::Version", Properties=dict(FunctionName={"Ref": side})
        )
        outputs[side] = dict(Value={"Ref": side + "Version"})
    return dict(Resources=resources, Outputs=outputs)


def probe(lam, account, name, outputs):
    for side in SIDES:
        arn = outputs[side]
        prefix = f"arn:aws:lambda:{REGION}:{account}:function:{name}-{side}:"
        require(
            arn.startswith(prefix) and re.fullmatch("[1-9][0-9]*", arn[len(prefix) :])
        )
        result = lam.invoke(
            FunctionName=arn,
            LogType="Tail",
            InvocationType="RequestResponse",
            Payload=b"{}",
        )
        require(result["StatusCode"] == 200 and "FunctionError" not in result)
        billed = re.search(
            rb"Billed Duration:\s*(\d+) ms", b64decode(result.get("LogResult", ""))
        )
        if billed:
            print(side, "billed ms", int(billed[1]), "memory MB", 128)
        require(result["ExecutedVersion"] == arn[len(prefix) :])
        require(
            json.loads(result["Payload"].read(1025))
            == {item: ("read" if item == side else "denied") for item in SIDES}
        )


def run(client, account):
    require(client("sts").get_caller_identity()["Account"] == account)
    name = "tea-check-" + uuid4().hex[:16]
    cf = client("cloudformation")
    print("Synthetic stack", name, flush=True)
    spec = template(account, name)
    stack = cf.create_stack(
        StackName=name,
        TemplateBody=json.dumps(spec),
        Capabilities=["CAPABILITY_IAM"],
        OnFailure="DELETE",
        TimeoutInMinutes=5,
        ClientRequestToken=name,
    )["StackId"]
    require(
        stack.startswith(f"arn:aws:cloudformation:{REGION}:{account}:stack/{name}/")
    )
    config = dict(Delay=3, MaxAttempts=120)
    cf.get_waiter("stack_create_complete").wait(StackName=stack, WaiterConfig=config)
    try:
        (row,) = cf.describe_stacks(StackName=stack)["Stacks"]
        require(row["StackId"] == stack and row["StackStatus"] == "CREATE_COMPLETE")
        outputs = {item["OutputKey"]: item["OutputValue"] for item in row["Outputs"]}
        require(set(outputs) == set(SIDES))
        start = time.monotonic()
        probe(client("lambda"), account, name, outputs)
        print(
            "Two intended reads and two denials verified in %.2fs"
            % (time.monotonic() - start),
            flush=True,
        )
    finally:
        cf.delete_stack(StackName=stack)
        cf.get_waiter("stack_delete_complete").wait(
            StackName=stack, WaiterConfig=config
        )
        print("Synthetic stack removed", flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--account", required=True)
    parser.add_argument("--create-and-remove", action="store_true", required=True)
    args = parser.parse_args()
    import boto3
    from botocore.config import Config

    config = Config(
        connect_timeout=3,
        read_timeout=15,
        ignore_configured_endpoint_urls=True,
        retries={"total_max_attempts": 1},
    )
    try:
        run(
            lambda service: boto3.client(service, region_name=REGION, config=config),
            args.account,
        )
    except Exception as error:
        print(
            "Probe blocked",
            type(error).__name__,
            getattr(error, "response", {}).get("Error", {}).get("Code", ""),
            file=sys.stderr,
        )
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
