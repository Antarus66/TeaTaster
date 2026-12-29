"""Plan limits in USD cents. Never obtain credentials or change subscriptions."""

HOSTING_LIMIT = 1500
MONTHLY_LIMIT = 2500
MONTHLY = {
    "hosting",
    "actions",
    "storage",
    "monitoring",
    "staff",
    "edge",
    "dns",
    "tax",
    "transfer",
}
ANNUAL = {"domain_first_year", "domain_renewal"}
LINES = MONTHLY | ANNUAL | {"one_time"}
METERS = {"storage", "compute", "transfer"}


def estimate(prices):
    """Use the higher of the first year and renewal, rounded up to a cent."""
    if (
        set(prices) != LINES
        or any(type(value) is not int or value < 0 for value in prices.values())
        or not prices["hosting"]
    ):
        raise ValueError("Incomplete price review")
    base = sum(prices[key] for key in MONTHLY)
    recurring = base + (max(prices[key] for key in ANNUAL) + 11) // 12
    return dict(
        monthly_cents=recurring,
        initial_cents=base + prices["domain_first_year"] + prices["one_time"],
        within_plan=prices["hosting"] <= HOSTING_LIMIT and recurring <= MONTHLY_LIMIT,
    )


def pressure(meters):
    """Each meter uses the same units for actual, projected and available allowance."""
    if set(meters) != METERS:
        raise ValueError("Incomplete quota review")
    alerts = {}
    for key, row in meters.items():
        used, projected, limit = (row[k] for k in ("used", "projected", "limit"))
        if any(type(n) is not int for n in (used, projected, limit)) or not (
            0 <= used <= projected and 0 < limit
        ):
            raise ValueError("Invalid quota observation")
        if projected >= limit:
            alerts[key] = "exhaustion"
        elif used * 100 >= 90 * limit:
            alerts[key] = "90%"
        elif used * 100 >= 70 * limit:
            alerts[key] = "70%"
    return alerts
