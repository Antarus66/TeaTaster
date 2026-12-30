"""Render one S3 gateway endpoint for the private Frankfurt release subnet."""

import argparse
import json
import re


def template(account, vpc, table, evidence, backups, roles):
    if (
        not re.fullmatch(r"[0-9]{12}", account)
        or not re.fullmatch("vpc-[a-f0-9]{17}", vpc)
        or not re.fullmatch("rtb-[a-f0-9]{17}", table)
        or evidence == backups
        or not all(
            re.fullmatch("[a-z0-9][a-z0-9-]{1,61}[a-z0-9]", name)
            for name in (evidence, backups)
        )
        or not roles
        or len(set(roles)) != len(roles)
        or not all(re.fullmatch("tea-[a-z0-9-]{1,60}", name) for name in roles)
    ):
        raise ValueError("Invalid private route inputs")
    store = f"arn:aws:s3:::{evidence}"
    archive = f"arn:aws:s3:::{backups}"

    def allow(actions, resources):
        # The endpoint filters requests. Existing IAM and bucket policies still apply.
        return dict(
            Effect="Allow",
            Principal="*",
            Action=["s3:" + action for action in actions],
            Resource=resources,
            Condition={
                "Bool": {"aws:SecureTransport": "true"},
                "StringEquals": {
                    "aws:ResourceAccount": account,
                    "aws:PrincipalArn": [
                        f"arn:aws:iam::{account}:role/{role}" for role in sorted(roles)
                    ],
                },
            },
        )

    policy = dict(
        Version="2012-10-17",
        Statement=[
            allow(
                ["GetBucketVersioning", "GetBucketPublicAccessBlock"], [store, archive]
            ),
            allow(["ListBucket"], [store]),
            allow(
                ["GetObject", "GetObjectVersion", "PutObject"],
                [store + "/*", archive + "/archives/*", archive + "/receipts/*"],
            ),
        ],
    )
    if len(json.dumps(policy)) > 20480:
        raise ValueError("Endpoint policy too large")
    endpoint = dict(
        Type="AWS::EC2::VPCEndpoint",
        Properties=dict(
            VpcEndpointType="Gateway",
            ServiceName="com.amazonaws.eu-central-1.s3",
            VpcId=vpc,
            RouteTableIds=[table],
            PolicyDocument=policy,
        ),
    )
    return dict(
        AWSTemplateFormatVersion="2010-09-09",
        Rules=dict(
            Deployment=dict(
                Assertions=[
                    {"Assert": {"Fn::Equals": [{"Ref": key}, value]}}
                    for key, value in (
                        ("AWS::AccountId", account),
                        ("AWS::Region", "eu-central-1"),
                    )
                ]
            )
        ),
        Resources=dict(PrivateStorage=endpoint),
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ("account", "vpc", "table", "evidence", "backups"):
        parser.add_argument("--" + key, required=True)
    parser.add_argument("--role", action="append", required=True, dest="roles")
    print(json.dumps(template(**vars(parser.parse_args())), indent=2))
