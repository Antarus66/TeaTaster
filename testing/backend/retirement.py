"""Keep protected A inputs separate from B's shipped application."""

from copy import deepcopy
from pathlib import Path

PROTECTED = "5bfebf322192629e5f1f7eea5fdb62735a4b1a11"
ACTIVE_MODULES = (
    "tea.tests.test_retirement",
    "tea.tests.test_feature_flags",
    "tea.tests.test_media_schema",
    "tea.tests.test_navigation",
    "tea.features.accounts.tests.test_callbacks",
    "tea.features.accounts.tests.test_session_flags",
    "tea.features.accounts.tests.test_styles",
    "tea.features.accounts.tests.test_providers",
)
PRODUCT = (
    "logout/",
    "public/tastings/{token}/",
    "session/",
    "tastings/",
    "tastings/{id}/",
    "tastings/{id}/restore/",
    "tastings/{id}/share/",
    "tastings/{id}/trash/",
    "tea-types/",
    "teas/",
    "teas/{id}/",
    "trash/",
    "trash/empty/",
    "wheels/current/",
    "wheels/{id}/",
)
COMPONENTS = (
    "Detail",
    "ErrorFields",
    "ErrorValue",
    "InvalidCursor",
    "InvalidInput",
    "LinkData",
    "PatchedConsentRequest",
    "StaleEntry",
    "TeaUpdate",
)


def active_schema(dual):
    expected = deepcopy(dual)
    for resource in PRODUCT:
        del expected["paths"]["/api/v1/" + resource]
    for name in COMPONENTS:
        del expected["components"]["schemas"][name]
    account = expected["components"]["schemas"]["Account"]
    account["properties"]["premium_styles"] = {"type": "boolean"}
    account["required"] = sorted([*account["required"], "premium_styles"])
    schemas = expected["components"]["schemas"]
    schemas["BrowserFlags"] = {
        "type": "object",
        "properties": {
            "tea_taster_probe": {"type": "boolean"},
            "tasting_styles": {"type": "boolean"},
            "premium_wheels": {"type": "boolean"},
            "auth_github": {"type": "boolean"},
            "auth_google": {"type": "boolean"},
            "auth_facebook": {"type": "boolean"},
        },
        "required": ["tea_taster_probe"],
        "description": "Only these keys may be evaluated for the browser.",
    }
    schemas["Session"]["properties"]["feature_flags"] = {
        "$ref": "#/components/schemas/BrowserFlags"
    }
    return expected


def fixture(archive):
    """Bind archived v1 adapters to current models in a test package."""
    source = archive / "backend"
    output = archive / "protected"
    output.mkdir()
    for feature in (
        "accounts",
        "wheels",
        "collection",
        "tastings",
        "tastings/trash",
        "sharing",
    ):
        folder = output / feature
        folder.mkdir(exist_ok=True)
        package = "tea.features." + feature.replace("/", ".")
        files = ["views", "urls"]
        if feature in ("collection", "sharing"):
            files.append("serializers")
        if feature in ("collection", "tastings/trash"):
            files.append("services")
        for name in files:
            path = source / "tea/features" / feature / (name + ".py")
            code = path.read_text().replace(
                "from tea.common.pagination ", "from protected.pagination "
            )
            code = code.replace(
                "from tea.common.serializers ", "from protected.serializers "
            )
            for module in (
                "adapters",
                "models",
                "queries",
                "services",
                "serializers",
                "exceptions",
            ):
                if module not in files:
                    code = code.replace(f"from .{module} ", f"from {package}.{module} ")
            (folder / path.name).write_text(code)
    for name in ("pagination", "serializers"):
        path = source / "tea/common" / (name + ".py")
        (output / path.name).write_bytes(path.read_bytes())
    policy = (source / "config/private_cache.py").read_text()
    (output / "private_cache.py").write_text(
        policy.replace("from .problems ", "from config.problems ")
    )
    return [
        "-v",
        f"{Path(__file__).with_name('history')}:/app/history:ro",
        "-v",
        f"{output}:/app/protected:ro",
        "-e",
        "DJANGO_SETTINGS_MODULE=config.settings",
    ]
