"""One reviewed transition from the original Lightsail baseline to SES."""

import re

from config.managed import managed_mail_environment, serving_inputs
from provider.tea_host import parameter
from release import digest


def binding(profile, client):
    activation = profile["activate_mail"]
    prefix = f"arn:aws:ssm:eu-central-1:{profile['account']}:parameter/teawheel/"
    password = parameter(client("ssm"), prefix + "api/SMTP_PASSWORD", 1, prefix)
    return fields(activation, password)


def fields(activation, password):
    if set(activation) != {"username", "target"} or not re.fullmatch(
        "[0-9a-f]{64}", activation["target"]
    ):
        raise ValueError("Invalid activation")
    return managed_mail_environment(
        dict(mode="account-mail", username=activation["username"])
    ) | {"TEA_INPUT_SMTP_PASSWORD": password}


def transition(settings, activation, values=None):
    """Rollback removes exactly the added keys without needing SSM."""
    api = settings["containers"]["api"]["environment"]
    if values is None:
        expected = fields(activation, api["TEA_INPUT_SMTP_PASSWORD"])
        if any(api.get(k) != v for k, v in expected.items()):
            raise ValueError("Unexpected mail settings")
        for key in expected:
            del api[key]
    else:
        if set(api).intersection(values) or values != fields(
            activation, values["TEA_INPUT_SMTP_PASSWORD"]
        ):
            raise ValueError("Unexpected activation inputs")
        api.update(values)
        if digest(settings) != activation["target"]:
            raise ValueError("Unreviewed mail settings")
    serving_inputs(api)
