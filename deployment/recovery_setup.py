"""Generate recovery role policies and an independent monitor. No API calls."""

import argparse
import json
from pathlib import Path
import re

from authority import ISSUER, MAIN, OWNER, REPO, REPOSITORY


def allow(actions, resources, **conditions):
    row = dict(Effect="Allow", Action=actions, Resource=resources)
    if conditions:
        row["Condition"] = conditions
    return row


def policy(*rules):
    return {"Version": "2012-10-17", "Statement": list(rules)}


def role(env, account, rules):
    claims = dict(
        aud="sts.amazonaws.com",
        sub=f"repo:{REPO}:environment:{env}",
        repository=REPO,
        repository_owner_id=OWNER,
        repository_id=REPOSITORY,
        environment=env,
        ref=MAIN,
        workflow="Protected recovery",
        job_workflow_ref=f"{REPO}/.github/workflows/protected-recovery.yml@{MAIN}",
    )
    trust = policy(
        dict(
            Effect="Allow",
            Principal={"Federated": f"arn:aws:iam::{account}:oidc-provider/{ISSUER}"},
            Action="sts:AssumeRoleWithWebIdentity",
            Condition={"StringEquals": {f"{ISSUER}:{k}": v for k, v in claims.items()}},
        )
    )
    deny = dict(
        Effect="Deny",
        Resource="*",
        Action=[
            "s3:DeleteObject*",
            "s3:PutLifecycleConfiguration",
            "s3:PutBucket*",
            "lightsail:*",
            "lambda:InvokeFunction",
            "cloudfront-keyvaluestore:*",
        ],
    )
    return dict(trust=trust, permissions=policy(*rules, deny))


def render(bucket, journal, parameter, alert, database):
    """Emit reviewed inputs for separate principals. Do not infer account consent."""
    identity = re.fullmatch(r"arn:aws:sns:(eu-[a-z]+-\d):(\d{12}):[\w-]+", alert)
    if (
        not identity
        or not re.fullmatch(r"[0-9a-f]{64}", database)
        or bucket == journal
        or not all(
            re.fullmatch(r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", b)
            for b in (bucket, journal)
        )
    ):
        raise ValueError("Invalid recovery target")
    region, account = identity.groups()
    if not re.fullmatch(
        f"arn:aws:ssm:{region}:{account}:parameter/[a-zA-Z0-9/_-]+", parameter
    ):
        raise ValueError("Expected one backup parameter in the same region and account")
    store, independent = [f"arn:aws:s3:::{b}" for b in (bucket, journal)]
    metadata = ["s3:GetBucketVersioning", "s3:GetBucketPublicAccessBlock"]

    def write(*prefixes):
        return allow(
            ["s3:PutObject"],
            [store + "/" + prefix + "/*" for prefix in prefixes],
            StringEquals={
                "s3:if-none-match": "*",
                "s3:x-amz-server-side-encryption": "AES256",
            },
        )

    notify = allow(["sns:Publish"], alert)
    archive = allow(["s3:GetObjectVersion"], store + "/archives/*")

    def receipts(*prefixes):
        return [
            allow(
                ["s3:ListBucket"],
                store,
                StringEquals={"s3:prefix": [p + "/" for p in prefixes]},
            ),
            allow(["s3:GetObject"], [store + "/" + p + "/*" for p in prefixes]),
        ]

    writer = role(
        "tea-backup",
        account,
        [
            notify,
            allow(metadata, store),
            write("archives", "receipts"),
            allow(["ssm:GetParameter"], parameter),
        ],
    )
    reader = role(
        "tea-drill",
        account,
        [
            notify,
            allow(metadata, [store, independent]),
            archive,
            *receipts("receipts"),
            allow(
                ["s3:GetObject"],
                [
                    independent + "/removals/*",
                    independent + "/verified-heads/" + database + ".json",
                ],
            ),
            write("drills"),
        ],
    )
    rules = policy(
        notify,
        archive,
        *receipts("receipts", "drills"),
        allow(
            ["s3:ListBucketVersions"], store, StringEquals={"s3:prefix": "archives/"}
        ),
        allow(
            ["cloudwatch:PutMetricData"],
            "*",
            StringEquals={"cloudwatch:namespace": "TeaTaster/Recovery"},
        ),
    )
    monitor = {
        "AWSTemplateFormatVersion": "2010-09-09",
        "Parameters": {
            "HourlyState": {
                "Type": "String",
                "AllowedValues": ["DISABLED", "ENABLED"],
                "Default": "DISABLED",
            },
            "AlarmOwner": {
                "Type": "String",
                "AllowedValues": ["Existing", "Monitor"],
                "Description": "Reuse a verified Fresh alarm or create one in this stack.",
            },
        },
        "Conditions": {
            "CreateAlarm": {"Fn::Equals": [{"Ref": "AlarmOwner"}, "Monitor"]}
        },
        "Resources": {
            "Missing": {
                "Type": "AWS::CloudWatch::Alarm",
                "Condition": "CreateAlarm",
                "Properties": {
                    "AlarmName": {"Fn::Sub": "${AWS::StackName}-Fresh"},
                    "ActionsEnabled": True,
                    "Namespace": "TeaTaster/Recovery",
                    "MetricName": "Fresh",
                    "Statistic": "Minimum",
                    "Period": 7200,
                    "EvaluationPeriods": 1,
                    "ComparisonOperator": "LessThanThreshold",
                    "Threshold": 1,
                    "TreatMissingData": "breaching",
                    "AlarmActions": [alert],
                },
            },
            "MonitorRole": {
                "Type": "AWS::IAM::Role",
                "Properties": {
                    "AssumeRolePolicyDocument": policy(
                        dict(
                            Effect="Allow",
                            Principal={"Service": "lambda.amazonaws.com"},
                            Action="sts:AssumeRole",
                        )
                    ),
                    "Policies": [
                        dict(PolicyName="ReadOnlyRecoveryMonitor", PolicyDocument=rules)
                    ],
                },
            },
            "Monitor": {
                "Type": "AWS::Lambda::Function",
                "Properties": {
                    "Role": {"Fn::GetAtt": ["MonitorRole", "Arn"]},
                    "Handler": "index.handler",
                    "Runtime": "python3.12",
                    "Timeout": 60,
                    "Code": {
                        "ZipFile": Path(__file__).with_name("monitor.py").read_text()
                    },
                    "Environment": {
                        "Variables": dict(
                            ALERT_TOPIC=alert,
                            BACKUP_BUCKET=bucket,
                            DATABASE_FINGERPRINT=database,
                        )
                    },
                },
            },
            "Hourly": {
                "Type": "AWS::Events::Rule",
                "Properties": {
                    "ScheduleExpression": "rate(1 hour)",
                    "State": {"Ref": "HourlyState"},
                    "Targets": [
                        dict(
                            Arn={"Fn::GetAtt": ["Monitor", "Arn"]}, Id="RecoveryMonitor"
                        )
                    ],
                },
            },
            "Invoke": {
                "Type": "AWS::Lambda::Permission",
                "Properties": {
                    "FunctionName": {"Ref": "Monitor"},
                    "Action": "lambda:InvokeFunction",
                    "Principal": "events.amazonaws.com",
                    "SourceArn": {"Fn::GetAtt": ["Hourly", "Arn"]},
                },
            },
        },
    }
    return {"tea-backup": writer, "tea-drill": reader, "monitor": monitor}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("bucket", "journal", "parameter", "alert", "database"):
        parser.add_argument("--" + name, required=True)
    print(json.dumps(render(**vars(parser.parse_args())), indent=2))
