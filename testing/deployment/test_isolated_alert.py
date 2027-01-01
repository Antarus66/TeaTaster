"""Confirm strict destination, message correlation, failure behavior and cleanup."""

from contextlib import ExitStack
import json
import sys
import unittest
from unittest.mock import Mock, patch

from fixtures import ROOT
import isolated_alert as alert

sys.path.insert(0, str(ROOT / "deployment"))
import monitor


class IsolatedAlert(unittest.TestCase):
    def setUp(self):
        self.account = "123456789012"
        self.name = "tea-alert-" + "a" * 32
        self.topic = f"arn:aws:sns:{alert.REGION}:{self.account}:{self.name}"
        self.arn = f"arn:aws:sqs:{alert.REGION}:{self.account}:{self.name}"
        self.queue = (
            f"https://sqs.{alert.REGION}.amazonaws.com/{self.account}/{self.name}"
        )
        self.sns, self.sqs = Mock(), Mock()
        self.sns.create_topic.return_value = {"TopicArn": self.topic}
        self.sqs.create_queue.return_value = {"QueueUrl": self.queue}
        self.sns.subscribe.return_value = {"SubscriptionArn": self.topic + ":uuid"}
        self.sub = dict(
            Owner=self.account,
            Protocol="sqs",
            Endpoint=self.arn,
            SubscriptionArn=self.topic + ":uuid",
        )
        self.sns.list_subscriptions_by_topic.return_value = {
            "Subscriptions": [self.sub]
        }
        self.sns.publish.side_effect = self.publish
        self.sqs.receive_message.side_effect = self.receive
        self.replace = {}
        self.enterContext(
            patch.dict(
                sys.modules,
                {"boto3": Mock(), "botocore": Mock(), "botocore.config": Mock()},
            )
        )

    def publish(self, TopicArn, Message):
        self.envelope = dict(
            Type="Notification",
            TopicArn=TopicArn,
            Message=Message,
            MessageId=str(self.sns.publish.call_count),
        )
        return {"MessageId": self.envelope["MessageId"]}

    def receive(self, **_):
        return {
            "Messages": [
                dict(
                    Body=json.dumps(self.envelope | self.replace),
                    ReceiptHandle="synthetic",
                )
            ]
        }

    def exercise(self):
        with ExitStack() as cleanup:
            topic, queue = alert.subscribe(
                self.sns, self.sqs, self.account, self.name, cleanup
            )
            alert.exercise(monitor, self.sns, self.sqs, topic, queue)

    def test_delivery_on_both_failure_paths(self):
        self.exercise()
        self.assertEqual(self.sns.publish.call_count, 2)
        self.assertEqual(self.sqs.delete_message.call_count, 2)
        rule = alert.policy(self.topic, self.arn, self.account)["Statement"][0]
        self.assertEqual(rule["Resource"], self.arn)
        self.assertEqual(rule["Condition"]["ArnEquals"]["aws:SourceArn"], self.topic)
        self.assertEqual(
            rule["Condition"]["StringEquals"]["aws:SourceAccount"], self.account
        )

    def test_unexpected_receiver_aborts_before_sending(self):
        self.sub["Endpoint"] = "wrong"
        with self.assertRaises(ValueError):
            self.exercise()
        self.sns.publish.assert_not_called()
        self.sns.unsubscribe.assert_called_once()
        self.sqs.delete_queue.assert_called_once()
        self.sns.delete_topic.assert_called_once()

    def test_wrong_message_cannot_prove_delivery(self):
        self.replace = {"MessageId": "earlier"}
        with self.assertRaises(ValueError):
            self.exercise()
        self.sqs.delete_message.assert_not_called()
        self.sqs.delete_queue.assert_called_once()
        self.sns.delete_topic.assert_called_once()
