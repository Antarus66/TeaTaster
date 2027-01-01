"""The temporary IAM test cannot target any operational parameter or job."""

from io import BytesIO
import json
import unittest
from unittest.mock import Mock, patch

import isolated_iam as lab

ACCOUNT = "123456789012"
STACK = "tea-check-" + "a" * 16
ARN = f"arn:aws:lambda:{lab.REGION}:{ACCOUNT}:function:{STACK}-"


class Isolation(unittest.TestCase):
    def test_synthetic_roles_have_only_exact_self_reads(self):
        spec = lab.template(ACCOUNT, STACK)
        rows = spec["Resources"]
        role = rows["Role"]["Properties"]
        (policy,) = role["Policies"]
        statements = policy["PolicyDocument"]["Statement"]
        self.assertEqual(len(statements), 2)
        for side, statement in zip(lab.SIDES, statements):
            self.assertEqual(
                statement,
                dict(
                    Effect="Allow",
                    Action="ssm:GetParameter",
                    Resource=f"arn:aws:ssm:{lab.REGION}:{ACCOUNT}:parameter/{STACK}/{side}",
                    Condition={"ArnEquals": {"lambda:SourceFunctionArn": ARN + side}},
                ),
            )
        compile(lab.CODE, "index.py", "exec")
        with self.assertRaises(ValueError):
            lab.template(ACCOUNT, "tea-prepare")

    def test_denial_of_every_read_does_not_pass(self):
        client = Mock()
        outputs = {side: ARN + side + ":1" for side in lab.SIDES}
        for decision in ("read", "denied"):
            client.invoke.return_value = dict(
                ExecutedVersion="1",
                StatusCode=200,
                Payload=BytesIO(
                    json.dumps(dict.fromkeys(lab.SIDES, decision)).encode()
                ),
            )
            with self.assertRaises(ValueError):
                lab.probe(client, ACCOUNT, STACK, outputs)
        client.invoke.side_effect = [
            dict(
                ExecutedVersion="1",
                StatusCode=200,
                Payload=BytesIO(
                    json.dumps(
                        {k: "read" if k == s else "denied" for k in lab.SIDES}
                    ).encode()
                ),
            )
            for s in lab.SIDES
        ]
        lab.probe(client, ACCOUNT, STACK, outputs)

    def test_failure_removes_only_the_new_stack(self):
        services = {n: Mock() for n in ("sts", "cloudformation", "lambda")}
        services["sts"].get_caller_identity.return_value = dict(Account=ACCOUNT)
        stack = f"arn:aws:cloudformation:{lab.REGION}:{ACCOUNT}:stack/{STACK}/unique"
        cf = services["cloudformation"]
        cf.create_stack.return_value = {"StackId": stack}
        cf.describe_stacks.return_value = {
            "Stacks": [dict(StackId=stack, StackStatus="CREATE_COMPLETE", Outputs=[])]
        }
        with (
            patch.object(lab, "uuid4", return_value=Mock(hex="a" * 32)),
            self.assertRaises(ValueError),
        ):
            lab.run(services.__getitem__, ACCOUNT)
        cf.delete_stack.assert_called_once_with(StackName=stack)
        services["lambda"].invoke.assert_not_called()
