"""Account-independent, separately packaged Lambda provider bindings."""

import json
import os
import re
from types import SimpleNamespace

from authority import release_role
from journal import unique

from .authority_checks import Authority, require


def parameter(ssm, arn, version, prefix):
    require(arn.startswith(prefix) and type(version) is int and version > 0)
    value = ssm.get_parameter(Name=f"{arn}:{version}", WithDecryption=True)["Parameter"]
    require(value["Type"] == "SecureString" and value["ARN"] == arn)
    require(value["Version"] == version and bool(value["Value"].strip()))
    return value["Value"]


class Evidence:
    def __init__(self, client, account, bucket, service):
        self.client, self.account, self.bucket = client, account, bucket
        self.prefix = f"releases/{service}/"

    def request(self, operation, args):
        require(args["Bucket"] == self.bucket)
        return operation(**args, ExpectedBucketOwner=self.account)

    def get_public_access_block(self, **args):
        return self.request(self.client.get_public_access_block, args)

    def get_bucket_versioning(self, **args):
        return self.request(self.client.get_bucket_versioning, args)

    def get_object(self, **args):
        require(
            args["Key"].startswith(self.prefix) and args["ChecksumMode"] == "ENABLED"
        )
        return self.request(self.client.get_object, args)

    def put_object(self, **args):
        require(args["Key"].startswith(self.prefix))
        require(
            args["ServerSideEncryption"] == "AES256" and bool(args["ChecksumSHA256"])
        )
        if "IfMatch" in args:
            require(
                "IfNoneMatch" not in args and args["IfMatch"] not in ("", "*", None)
            )
        else:
            require(args["IfNoneMatch"] == "*")
        return self.request(self.client.put_object, args)


def bindings():
    import boto3
    from botocore.config import Config
    from .site import Site

    env = os.environ
    arn = env["TEA_CONTROLLER_VERSION_ARN"]
    release_role(env["TEA_ENVIRONMENT"], arn)
    region, account = arn.split(":")[3:5]
    require(region == env["AWS_REGION"] == "eu-central-1")
    require(arn.split(":")[-1] == env["AWS_LAMBDA_FUNCTION_VERSION"])
    require(re.fullmatch("[a-z][a-z0-9-]{0,50}", env["TEA_SERVICE"]) is not None)
    config = Config(
        connect_timeout=3,
        read_timeout=20,
        retries={"total_max_attempts": 1},
        ignore_configured_endpoint_urls=True,
    )

    def client(name):
        return boto3.client(name, region_name=region, config=config)

    ssm = client("ssm")
    prefix = f"arn:aws:ssm:{region}:{account}:parameter/teawheel/"

    def read(ref):
        return parameter(ssm, ref["arn"], ref["version"], prefix)

    profile = json.loads(
        read(dict(arn=env["TEA_PROFILE_ARN"], version=int(env["TEA_PROFILE_VERSION"]))),
        object_pairs_hook=unique,
    )
    require(profile["controller"] == arn and profile["service"] == env["TEA_SERVICE"])
    require(profile["bucket"] == env["TEA_RELEASE_BUCKET"])
    site = Site(profile, client, read)
    token = read(profile["github"])
    return SimpleNamespace(
        coordination_client=client("s3"),
        storage=Evidence(client("s3"), account, profile["bucket"], profile["service"]),
        github_token=lambda: token,
        protections=Authority(token, profile["reviewers_unavailable"]),
        site=site,
    )
