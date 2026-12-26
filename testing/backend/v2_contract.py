"""Independent operation contract for the versioned API."""

PREFIX = "/api/v2/"
WHEELS = ("wheels/current/", "wheels/{id}/")
OPERATIONS = {("get", PREFIX + route) for route in WHEELS}
ROUTES = [
    ["api/v2/wheels/current/", "v2-current-wheel", []],
    ["api/v2/wheels/<int:pk>/", "v2-pinned-wheel", ["pk"]],
]
WHEEL_RESPONSES = {
    "200": "application/json",
    "404": "application/problem+json",
    "406": "application/problem+json",
}


def complete(paths, legacy):
    """Match both inventories exactly. Do not ignore future prefixes."""
    present = {(method, path) for path, methods in paths.items() for method in methods}
    return present == legacy | OPERATIONS


def wheel_contract(operation):
    responses = operation["responses"]
    return set(responses) == WHEEL_RESPONSES.keys() and all(
        list(responses[status]["content"]) == [media]
        for status, media in WHEEL_RESPONSES.items()
    )


def verify_additions(baseline, candidate, components):
    """Check versioned additions without copying v1."""
    legacy = {
        (method, path)
        for path, methods in baseline["paths"].items()
        for method in methods
    }
    if not complete(candidate["paths"], legacy):
        return "operation set"
    schemas = candidate["components"]["schemas"]
    old = set(baseline["components"]["schemas"])
    if set(schemas) != old | set(components):
        return "component set"
    for name in components:
        if schemas[name] != components[name]:
            return f"component {name}"
    for method, path in OPERATIONS:
        op = candidate["paths"][path][method]
        if not wheel_contract(op):
            return f"wheel status or media for {method} {path}"
    return None
