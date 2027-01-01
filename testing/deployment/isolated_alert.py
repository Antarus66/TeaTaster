"""Exercise recovery failure delivery to a temporary SQS receiver in Frankfurt."""

import argparse
from contextlib import ExitStack
import importlib.util
import json
from pathlib import Path
import re
import time
from unittest.mock import Mock, patch
from uuid import uuid4

REGION = "eu-central-1"


def require(condition):
    if not condition:
        raise ValueError("Isolated alert delivery unverified")


def policy(topic, arn, account):
    return dict(
        Version="2012-10-17",
        Statement=[
            dict(
                Effect="Allow",
                Principal={"Service": "sns.amazonaws.com"},
                Action="sqs:SendMessage",
                Resource=arn,
                Condition={
                    "ArnEquals": {"aws:SourceArn": topic},
                    "StringEquals": {"aws:SourceAccount": account},
                },
            )
        ],
    )


def subscribe(sns, sqs, account, name, cleanup):
    require(re.fullmatch("[0-9]{12}", account))
    require(re.fullmatch("tea-alert-[a-f0-9]{32}", name))
    topic = sns.create_topic(Name=name)["TopicArn"]
    require(topic == f"arn:aws:sns:{REGION}:{account}:{name}")
    cleanup.callback(sns.delete_topic, TopicArn=topic)
    arn = f"arn:aws:sqs:{REGION}:{account}:{name}"
    queue = sqs.create_queue(
        QueueName=name,
        Attributes={
            "SqsManagedSseEnabled": "true",
            "MessageRetentionPeriod": "300",
        },
    )["QueueUrl"]
    require(queue == f"https://sqs.{REGION}.amazonaws.com/{account}/{name}")
    cleanup.callback(sqs.delete_queue, QueueUrl=queue)
    sqs.set_queue_attributes(
        QueueUrl=queue,
        Attributes={"Policy": json.dumps(policy(topic, arn, account))},
    )
    sub = sns.subscribe(
        TopicArn=topic, Protocol="sqs", Endpoint=arn, ReturnSubscriptionArn=True
    )["SubscriptionArn"]
    require(sub.startswith(topic + ":"))
    cleanup.callback(sns.unsubscribe, SubscriptionArn=sub)
    listed = sns.list_subscriptions_by_topic(TopicArn=topic)
    require(not listed.get("NextToken"))
    (row,) = listed["Subscriptions"]
    require(
        row["Owner"] == account
        and row["Protocol"] == "sqs"
        and row["Endpoint"] == arn
        and row["SubscriptionArn"] == sub
    )
    return topic, queue


def exercise(monitor, sns, sqs, topic, queue):
    # Never submit a production metric or read a production archive.
    s3 = Mock(spec=["list_objects_v2"])
    s3.list_objects_v2.side_effect = PermissionError("synthetic read denial")
    metrics = Mock(spec=["put_metric_data"])
    receiver = Mock(spec=["publish"])
    ids = []

    def publish(TopicArn, Message):
        require(TopicArn == topic and Message == expected)
        result = sns.publish(TopicArn=topic, Message=Message)
        ids.append(result["MessageId"])
        return result

    receiver.publish.side_effect = publish
    clients = {"sns": receiver, "s3": s3, "cloudwatch": metrics}
    for fail in (False, True):
        start = time.monotonic()
        metrics.reset_mock()
        receiver.reset_mock()
        metrics.put_metric_data.side_effect = PermissionError() if fail else None
        status = "Recovery metric failed" if fail else "Recovery unverified"
        expected = (
            status
            + ". Backup age unknown minutes. Recovery reference unavailable. Keep admission closed."
        )
        with (
            patch.dict(
                "os.environ",
                ALERT_TOPIC=topic,
                BACKUP_BUCKET="synthetic",
                DATABASE_FINGERPRINT="0" * 64,
            ),
            patch("boto3.client", side_effect=lambda name, **_: clients[name]),
        ):
            try:
                monitor.handler({}, None)
            except RuntimeError as error:
                require(fail and str(error) == "Recovery metric failed")
            else:
                require(not fail)
        metrics.put_metric_data.assert_called_once_with(
            Namespace="TeaTaster/Recovery",
            MetricData=[{"MetricName": "Fresh", "Value": 0}],
        )
        receiver.publish.assert_called_once()
        require(len(set(ids)) == len(ids))
        messages = sqs.receive_message(
            QueueUrl=queue, MaxNumberOfMessages=1, WaitTimeSeconds=10
        ).get("Messages", [])
        (message,) = messages
        record = json.loads(message["Body"])
        require(
            record["Type"] == "Notification"
            and record["TopicArn"] == topic
            and record["MessageId"] == ids[-1]
            and record["Message"] == expected
        )
        sqs.delete_message(QueueUrl=queue, ReceiptHandle=message["ReceiptHandle"])
        print(status, "received in %.3fs" % (time.monotonic() - start), flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--account", required=True)
    parser.add_argument("--monitor", type=Path, required=True)
    parser.add_argument("--create-and-remove", action="store_true", required=True)
    args = parser.parse_args()
    import boto3
    from botocore.config import Config

    config = Config(
        connect_timeout=3,
        read_timeout=14,
        ignore_configured_endpoint_urls=True,
        retries={"total_max_attempts": 1},
    )

    def client(name):
        return boto3.client(name, region_name=REGION, config=config)

    require(client("sts").get_caller_identity()["Account"] == args.account)
    spec = importlib.util.spec_from_file_location("monitor", args.monitor)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    sns, sqs = client("sns"), client("sqs")
    name = "tea-alert-" + uuid4().hex
    print("Synthetic alert route", name, flush=True)
    with ExitStack() as cleanup:
        topic, queue = subscribe(sns, sqs, args.account, name, cleanup)
        exercise(module, sns, sqs, topic, queue)
    print("Temporary subscription, queue and topic removed", flush=True)


if __name__ == "__main__":
    main()
