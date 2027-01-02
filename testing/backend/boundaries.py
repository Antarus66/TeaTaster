"""Check dependencies without loading Django or the application."""

import ast
from dataclasses import dataclass
from graphlib import CycleError, TopologicalSorter
from importlib.util import resolve_name
from pathlib import Path

from contracts import Finding, Stage, fingerprint

ROOT_FILES = {"__init__", "apps", "models", "admin", "urls", "site"}
REGISTRIES = {"tea.admin", "tea.models", "tea.urls"}
ROOT_PACKAGES = {"features", "common", "management", "migrations", "tests"}
COMMON_LAYERS = {
    "admin",
    "exceptions",
    "fields",
    "pagination",
    "permissions",
    "serializers",
    "tests",
    "types",
    "validators",
}
FEATURE_LAYERS = COMMON_LAYERS | {
    "adapters",
    "models",
    "queries",
    "seeding",
    "services",
    "snapshots",
    "urls",
    "views",
}
API_LAYERS = {"serializers", "fields", "views", "urls"}
INTERFACES = {
    ("memberships", "accounts.terms"): {
        "queries.needs_acceptance",
        "queries.receipts_for",
    },
    ("accounts", "memberships"): {
        "queries.get_membership",
        "serializers.MembershipSerializer",
    },
    ("accounts.data", "memberships"): {"models.MembershipGrant"},
    ("tastings", "memberships"): {"queries.has_benefit"},
    ("accounts.data", "accounts"): {
        "models.Identity",
        "services.consume_recent_proof",
        "services.deletion_confirmation",
        "services.expire_owner_sessions",
        "services.has_recent_proof",
        "services.session_provider",
    },
    ("accounts.data", "accounts.terms"): {
        "queries.receipts_for",
        "serializers.TermsReceiptSerializer",
    },
    ("accounts.data", "collection"): {"models.Tea"},
    ("accounts.data", "tastings"): {
        "models.Tasting",
        "models.PurgedReceipt",
        "models.ObservationGroup",
        "models.Pick",
        "services.lock_save_owner",
    },
    ("accounts.data", "sharing"): {"models.ShareLink"},
    ("accounts.data", "retention"): {
        "services.RecoveryGapError",
        "services.record_account_erasure",
    },
    ("accounts.password", "accounts"): {
        "services.issue_password_proof",
        "services.session_provider",
    },
    ("accounts", "accounts.terms"): {
        "queries.first_password_review",
        "adapters.pending_registration",
        "snapshots.Notice",
        "snapshots.notice",
        "snapshots.current_terms",
        "adapters.start_registration",
    },
    ("tastings.trash", "retention"): {
        "services.record_tasting_removals",
        "services.policy.deletion_cutoff",
    },
    ("sharing", "retention"): {
        "services.record_grant_revocation",
        "services.ensure_delivery",
    },
    ("tastings", "collection"): {"models.Tea", "serializers.TeaSerializer"},
    ("tastings", "wheels"): {
        "models.WheelVersion",
        "queries.published_wheels",
        "queries.translation_rows",
        "serializers.AromaChoiceSerializer",
        "serializers.WheelEditionSerializer",
        "serializers.WheelSerializer",
        "snapshots.iter_colored_leaves",
        "snapshots.iter_leaf_eligibility",
    },
    ("sharing", "tastings"): {
        "models.Tasting",
        "queries.active_tastings",
        "queries.with_tasting_details",
        "services.locked_tastings",
        "serializers.ObservationGroupSerializer",
    },
    ("sharing", "collection"): {"models.Tea"},
    ("sharing", "wheels"): {"models.WheelVersion"},
    ("tastings.trash", "tastings"): {
        "models.Tasting",
        "queries.active_tastings",
        "services.locked_tastings",
        "services.lock_save_owner",
        "services.record_purged_receipts",
        "serializers.TastingSummarySerializer",
    },
    ("tastings.trash", "sharing"): {"services.revoke_locked_link"},
}
ORM_WRITES = {
    "bulk_create",
    "bulk_update",
    "create",
    "delete",
    "get_or_create",
    "save",
    "save_base",
    "update",
    "update_or_create",
}
OUTPUT_CORRECTION = "Share field declarations. Keep validation on submission."
HTTP_MODULES = (
    "django.http",
    "django.conf.urls",
    "django.core.handlers",
    "django.middleware",
    "requests",
    "httpx",
    "urllib.request",
    "http.client",
    "django.views",
    "django.shortcuts",
    "django.urls",
    "rest_framework",
    "drf_spectacular",
)
LOADERS = {
    "importlib.import_module",
    "__import__",
    "builtins.__import__",
    "django.utils.module_loading.import_string",
}


@dataclass(frozen=True)
class Module:
    name: str
    feature: str = ""
    layer: str = ""

    @classmethod
    def parse(cls, name: str):
        parts = name.split(".")
        if name == "tea.features":
            return cls(name)
        if parts[:2] == ["tea", "features"] and len(parts) >= 3:
            nested = parts[2:4] in (
                ["tastings", "trash"],
                ["accounts", "terms"],
                ["accounts", "data"],
                ["accounts", "password"],
            )
            end = 4 if nested else 3
            feature = ".".join(parts[2:end])
            return cls(name, feature, parts[end] if len(parts) > end else "")
        if parts[:2] == ["tea", "common"]:
            return cls(name, layer=parts[2] if len(parts) > 2 else "")
        if parts[0] in {"tea", "config"} and len(parts) >= 2:
            return cls(name, layer=parts[1])
        return cls(name)

    def belongs_to(self, *prefixes):
        return any(
            self.name == prefix or self.name.startswith(prefix + ".")
            for prefix in prefixes
        )

    @property
    def shared(self):
        return self.belongs_to("tea.common")


def module_from_path(relative):
    name = ".".join(relative.with_suffix("").parts[1:]).removesuffix(".__init__")
    package = name if relative.stem == "__init__" else name.rpartition(".")[0]
    return Module.parse(name), package


def placement(module, path):
    parts = path.parts[2:]
    if not module.name.startswith("tea."):
        return
    if len(parts) == 1 and path.stem not in ROOT_FILES:
        yield "APP_ROOT", "Move this module under tea/features/ or tea/tests/."
    if len(parts) > 1 and parts[0] not in ROOT_PACKAGES:
        yield "APP_ROOT", "Move this package under tea/features/ or tea/tests/."
    layers = COMMON_LAYERS if module.shared else FEATURE_LAYERS
    if (module.name == "tea.features" or module.feature or module.shared) and (
        (not module.layer and path.stem != "__init__")
        or (module.layer and module.layer not in layers)
    ):
        yield "LAYER", "Use a feature package and a named layer from boundaries.md."


def imports(tree, package):
    """Resolve targets, including local and aliased imports."""
    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                yield node, alias, alias.name
        elif isinstance(node, ast.ImportFrom):
            dotted = "." * node.level + (node.module or "")
            try:
                prefix = resolve_name(dotted, package)
            except ImportError:
                yield node, None, ""
                continue
            for alias in node.names:
                yield node, alias, f"{prefix}.{alias.name}"


def qualified(expr, aliases):
    if isinstance(expr, ast.Name):
        return aliases.get(expr.id, expr.id)
    if isinstance(expr, ast.Attribute):
        return f"{qualified(expr.value, aliases)}.{expr.attr}"
    if isinstance(expr, ast.Call):
        return qualified(expr.func, aliases)
    if isinstance(expr, ast.Subscript):
        return qualified(expr.value, aliases)
    return ""


def class_role(node, aliases, roles):
    role = None
    for base in node.bases:
        name = qualified(base, aliases).split(".")[-1]
        if name.endswith("Serializer"):
            role = "serializers"
        elif name.endswith(("View", "ViewSet")):
            role = "views"
        elif name == "Model":
            role = "models"
        elif name in roles:
            role = roles[name]
    return role


def definitions(tree, aliases):
    """Recognize local subclasses and decorated views at any depth."""
    roles = {}
    decorators = {"api_view", "require_POST", "require_GET", "require_http_methods"}
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef):
            if role := class_role(node, aliases, roles):
                roles[node.name] = role
                yield node, role
        elif isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
            if any(
                qualified(item, aliases).split(".")[-1] in decorators
                for item in node.decorator_list
            ):
                yield node, "views"


def feature_access(source, target):
    if target.layer in {"views", "urls"}:
        return  # FEATURE_VIEW already covers these.
    member = target.name.removeprefix(f"tea.features.{target.feature}").lstrip(".")
    allowed = INTERFACES.get((source.feature, target.feature))
    if any(part.startswith("_") for part in member.split(".")):
        yield "FEATURE_PRIVATE", "Use a public interface of the owning feature."
    elif not allowed:
        yield "FEATURE_EDGE", "Remove this dependency. See the direct feature table."
    elif (
        source.feature == "sharing"
        and target.feature in {"collection", "wheels"}
        and source.layer != "serializers"
    ):
        yield "FEATURE_INTERFACE", "Use these models only for public representations."
    elif member and member not in allowed:
        if not any(symbol.startswith(member + ".") for symbol in allowed):
            yield "FEATURE_INTERFACE", "Use only the public symbols in boundaries.md."


def layer_access(source, target):
    if source.layer == "queries" and target.layer == "services":
        yield "QUERY_SERVICE", "Call write services outside the read layer."
    if source.layer == "snapshots" and (
        target.layer in {"models", "queries", "services"}
        or target.belongs_to("django.db", "django.apps")
        or (target.belongs_to("django") and "models" in target.name.split("."))
    ):
        yield "SNAPSHOT_DB", "Pass the snapshot or catalog rows to this operation."
    if (
        source.name.startswith("tea.features.tastings.serializers.")
        and not source.belongs_to("tea.features.tastings.serializers.submission")
        and target.belongs_to(
            "tea.features.tastings.serializers.submission",
            "tea.features.tastings.serializers.TastingSubmissionSerializer",
            "tea.features.tastings.serializers.parse_submission",
            "tea.features.tastings.validators",
        )
    ):
        yield "OUTPUT_INPUT", OUTPUT_CORRECTION


def registry_access(source, target):
    if source.name in REGISTRIES and target.feature and target.layer != source.layer:
        yield "REGISTRY", f"Import only feature {source.layer} in {source.name}."
    if source.shared and target.belongs_to("tea.features", "tea.models"):
        yield "SHARED", "Pass data into common code. Remove the app dependency."


def role_access(source, target):
    if source.layer in {"models", "queries", "services", "snapshots", "validators"}:
        if target.layer in API_LAYERS or target.belongs_to(*HTTP_MODULES):
            yield "HTTP", "Move HTTP handling to views. Pass explicit values."
    if source.layer == "models" and target.layer in {"queries", "services"}:
        yield "MODEL", "Call services or queries outside model definitions."
    if source.feature and target.belongs_to("tea.models"):
        yield "DISCOVERY", "Use the feature model or a lazy relationship."


def forbidden(source, target):
    yield from registry_access(source, target)
    if source.layer == "tests":
        return
    yield from role_access(source, target)
    yield from layer_access(source, target)
    if source.feature and target.feature and source.feature != target.feature:
        if target.layer in {"views", "urls"}:
            yield "FEATURE_VIEW", "Call a public feature function instead of a view."
        if source.feature == "tastings" and target.feature in {
            "sharing",
            "tastings.trash",
        }:
            yield "TASTING_CORE", "Keep trash and sharing outside the tasting core."
        else:
            yield from feature_access(source, target)


def input_inheritance(tree, location):
    """Find local validation bases that require no import."""
    classes = [node for node in ast.walk(tree) if isinstance(node, ast.ClassDef)]
    inputs = set()
    for node in classes:
        methods = {
            child.name
            for child in node.body
            if isinstance(child, ast.FunctionDef | ast.AsyncFunctionDef)
        }
        inherits_input = any(
            isinstance(base, ast.Name) and base.id in inputs for base in node.bases
        )
        if inherits_input or any(name.startswith("validate") for name in methods):
            inputs.add(node.name)
            output = node.name == "ObservationGroupSerializer"
            if output or "to_representation" in methods:
                yield Finding(
                    location,
                    "OUTPUT_INPUT",
                    OUTPUT_CORRECTION,
                    fingerprint(ast.dump(node)),
                    node.lineno,
                )


def declaration_findings(module, tree, aliases, location):
    if module.name in REGISTRIES:
        for node in tree.body:
            if isinstance(node, ast.ClassDef | ast.FunctionDef | ast.AsyncFunctionDef):
                yield Finding(
                    location,
                    "REGISTRY",
                    f"Move {node.name} to its feature. Keep registration here.",
                    fingerprint(f"{type(node).__name__}:{node.name}"),
                    node.lineno,
                )

    if module.layer == "tests":
        return
    if module.feature == "tastings" and module.layer == "serializers":
        yield from input_inheritance(tree, location)
    for node, role in definitions(tree, aliases):
        if module.layer != role:
            yield Finding(
                location,
                "DEFINITION",
                f"Move {node.name} to {role}.py in its package.",
                fingerprint(f"{type(node).__name__}:{role}:{node.name}"),
                node.lineno,
            )


class QueryWrites(ast.NodeVisitor):
    """Follow manager and queryset assignments within their scope."""

    def __init__(self):
        self.names = {}
        self.writes = []

    def receiver(self, expr):
        match expr:
            case ast.Name(id=name):
                return self.names.get(name)
            case ast.Attribute(attr="objects" | "_base_manager" | "_default_manager"):
                return "queryset"
            case ast.Call(func=ast.Attribute(value=receiver, attr=method)):
                return self.result(self.receiver(receiver), method)
            case ast.Await(value=value):
                return self.receiver(value)
            case ast.Subscript(value=value):
                return self.result(self.receiver(value), "get")
        return None

    @staticmethod
    def result(receiver, method):
        # A projection remains a queryset until a row is read.
        if method in {"aggregate", "aaggregate", "in_bulk", "ain_bulk"}:
            return None
        if method in {"values", "values_list"} and receiver:
            return "projection"
        if method.removeprefix("a") in {"first", "last", "get", "latest", "earliest"}:
            return "instance" if receiver == "queryset" else None
        if method in {"filter", "exclude", "select_related", "prefetch_related"}:
            return receiver or "queryset"
        return receiver

    def visit_FunctionDef(self, node):
        outer = self.names
        self.names = outer.copy()
        for arg in ast.walk(node.args):
            if isinstance(arg, ast.arg):
                self.names.pop(arg.arg, None)
        self.generic_visit(node)
        self.names = outer

    def visit_AsyncFunctionDef(self, node):
        self.visit_FunctionDef(node)

    def bind(self, node, targets):
        self.generic_visit(node)
        receiver = self.receiver(node.value)
        for target in targets:
            if isinstance(target, ast.Name):
                self.names[target.id] = receiver

    def visit_Assign(self, node):
        self.bind(node, node.targets)

    def visit_AnnAssign(self, node):
        self.bind(node, [node.target])

    def visit_For(self, node):
        if isinstance(node.target, ast.Name):
            self.names[node.target.id] = self.result(self.receiver(node.iter), "get")
        self.generic_visit(node)

    def visit_AsyncFor(self, node):
        self.visit_For(node)

    def visit_Call(self, node):
        if (
            isinstance(node.func, ast.Attribute)
            and node.func.attr.removeprefix("a") in ORM_WRITES
            and self.receiver(node.func.value)
        ):
            self.writes.append(node)
        self.generic_visit(node)


def feature_packages(module):
    packages = {"tea.features", f"tea.features.{module.feature}"}
    for (caller, provider), symbols in INTERFACES.items():
        if caller == module.feature:
            prefix = f"tea.features.{provider}"
            packages.add(prefix)
            packages.update(prefix + "." + name.rpartition(".")[0] for name in symbols)
    if module.layer == "serializers":
        packages.add(f"tea.features.{module.feature}.serializers")
    return packages


def module_references(node, bindings, packages, aliases):
    """Keep local aliases within the function that imports them."""
    if isinstance(node, ast.ClassDef | ast.FunctionDef | ast.AsyncFunctionDef):
        aliases = aliases.copy()
    if isinstance(node, ast.arg):
        aliases.pop(node.arg, None)
    if node in bindings:
        aliases.update(bindings[node])
    if isinstance(node, ast.Attribute) and qualified(node.value, aliases) in packages:
        yield node, qualified(node, aliases)
    for child in ast.iter_child_nodes(node):
        yield from module_references(child, bindings, packages, aliases)


def dependency_findings(module, target_name, node, location, edges):
    identity = fingerprint(ast.dump(node) + target_name)
    target = Module.parse(target_name)
    for rule, correction in forbidden(module, target):
        yield Finding(location, rule, correction, identity, node.lineno)
    if (
        module.feature
        and target.feature
        and module.feature != target.feature
        and module.layer != "tests"
    ):
        edges.setdefault(module.feature, {}).setdefault(
            target.feature, (location, identity, node.lineno)
        )


def import_findings(module, tree, package, location, edges, aliases):
    bindings = {}
    for node, alias, target_name in imports(tree, package):
        if alias is None:
            yield Finding(
                location,
                "IMPORT",
                "Correct the relative import.",
                fingerprint(ast.dump(node)),
                node.lineno,
            )
            continue
        if alias.asname or isinstance(node, ast.ImportFrom):
            name = alias.asname or alias.name
            aliases[name] = target_name
            bindings.setdefault(node, {})[name] = target_name
        yield from dependency_findings(module, target_name, node, location, edges)

    packages = feature_packages(module)
    for node, target_name in module_references(tree, bindings, packages, {}):
        yield from dependency_findings(module, target_name, node, location, edges)


def inspect_file(path, root, edges):
    relative = path.relative_to(root)
    location = relative.as_posix()
    module, package = module_from_path(relative)
    for rule, correction in placement(module, relative):
        yield Finding(location, rule, correction, fingerprint(location))

    content = path.read_bytes()
    try:
        tree = ast.parse(content)
    except SyntaxError as exc:
        yield Finding(
            location,
            "SYNTAX",
            "Correct Python syntax.",
            fingerprint(content),
            exc.lineno or 1,
        )
        return

    aliases = {}
    yield from import_findings(module, tree, package, location, edges, aliases)
    yield from declaration_findings(module, tree, aliases, location)

    if module.layer == "queries":
        visitor = QueryWrites()
        visitor.visit(tree)
        for node in visitor.writes:
            yield Finding(
                location,
                "QUERY_WRITE",
                "Move ORM mutations into a service.",
                fingerprint(ast.dump(node)),
                node.lineno,
            )

    for node in ast.walk(tree):
        if isinstance(node, ast.Call) and qualified(node.func, aliases) in LOADERS:
            yield Finding(
                location,
                "DYNAMIC",
                "Review the dependency. Use a static import.",
                fingerprint(ast.dump(node)),
                node.lineno,
            )


def cycles(edges):
    try:
        TopologicalSorter(edges).prepare()
    except CycleError as exc:
        # The sorter lists dependants first. Report imports first.
        chain = list(reversed(exc.args[1]))
        location, identity, line = edges[chain[0]][chain[1]]
        yield Finding(
            location,
            "CYCLE",
            "Break the feature cycle " + " -> ".join(chain),
            identity,
            line,
        )


def check(root: Path) -> list[Stage]:
    findings = []
    if not (root / "backend/tea").is_dir():
        return [Stage("boundaries", "blocked", ("Check the backend/tea directory.",))]
    edges = {}
    for package in ("tea", "config"):
        for path in sorted((root / "backend" / package).rglob("*.py")):
            try:
                findings.extend(inspect_file(path, root, edges))
            except OSError as exc:
                message = f"Check {path.relative_to(root)}. {type(exc).__name__}."
                return [Stage("boundaries", "blocked", (message,))]
    findings.extend(cycles(edges))
    if not findings:
        return [Stage("boundaries", "pass")]
    findings.sort(key=lambda item: item.order)
    return [Stage("boundaries", "fail", findings=tuple(findings))]
