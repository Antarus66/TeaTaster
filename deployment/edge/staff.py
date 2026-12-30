"""Build the staff broker edge configuration offline. The origin key is private."""

from copy import deepcopy
import re

from .policy import CACHING_DISABLED, HEX, _items, distribution


def staff_policy(name):
    """Keep member sessions, viewer headers, query strings and tester tokens out."""
    return dict(
        Name=name,
        HeadersConfig=dict(
            HeaderBehavior="whitelist",
            Headers=_items(
                "Origin",
                "Content-Type",
                "Sec-Fetch-Site",
                "X-Tea-CSRF",
                "X-Tea-Deployment",
            ),
        ),
        CookiesConfig=dict(
            CookieBehavior="whitelist", Cookies=_items("__Host-tea_staff_attempt")
        ),
        QueryStringsConfig=dict(QueryStringBehavior="none"),
    )


def with_staff(*, broker_host, broker_key, broker_policy_id, **settings):
    """Create the application and both exact POST routes behind the same viewer gate."""
    if (
        not re.fullmatch(
            r"[a-z0-9]{10}\.execute-api\.eu-central-1\.amazonaws\.com", broker_host
        )
        or not re.fullmatch(HEX, broker_key)
        or settings["origin_key"] == broker_key
        or not broker_policy_id
        or broker_policy_id == settings["policy_id"]
    ):
        raise ValueError("Invalid broker binding")
    config = distribution(**settings)
    (origin,) = config["Origins"]["Items"]
    broker = dict(
        Id="staff-broker",
        DomainName=broker_host,
        CustomHeaders=_items(
            {"HeaderName": "X-Tea-Staff-Origin", "HeaderValue": broker_key}
        ),
        CustomOriginConfig=deepcopy(origin["CustomOriginConfig"]),
    )
    config["Origins"] = _items(origin, broker)
    paths = []
    for path in ("/staff-access/begin", "/staff-access/finish"):
        behavior = deepcopy(config["DefaultCacheBehavior"])
        behavior.update(
            PathPattern=path,
            TargetOriginId=broker["Id"],
            ViewerProtocolPolicy="https-only",
            CachePolicyId=CACHING_DISABLED,
            OriginRequestPolicyId=broker_policy_id,
        )
        paths.append(behavior)
    config["CacheBehaviors"] = _items(*paths)
    return config
