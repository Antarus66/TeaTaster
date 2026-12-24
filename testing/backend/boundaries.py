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
HTTP_MODULES = (
    "django.http",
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
            end = 4 if parts[2:4] == ["tastings", "trash"] else 3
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


def definitions(tree, aliases):
    """Recognize DRF bases, direct subclasses and decorated views."""
    roles = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef):
            for base in node.bases:
                name = qualified(base, aliases).split(".")[-1]
                if name.endswith("Serializer"):
                    roles[node.name] = "serializers"
                elif name.endswith(("View", "ViewSet")):
                    roles[node.name] = "views"
                elif name == "Model":
                    roles[node.name] = "models"
                elif name in roles:
                    roles[node.name] = roles[name]
            if node.name in roles:
                yield node, roles[node.name]
        if isinstance(node, ast.FunctionDef | ast.AsyncFunctionDef):
            for decorator in node.decorator_list:
                name = qualified(decorator, aliases).split(".")[-1]
                if name in {
                    "api_view",
                    "require_POST",
                    "require_GET",
                    "require_http_methods",
                }:
                    yield node, "views"
                    break


def forbidden(source, target):
    if source.name in REGISTRIES and target.feature and target.layer != source.layer:
        yield "REGISTRY", f"Import only feature {source.layer} in {source.name}."
    if source.shared and target.belongs_to("tea.features", "tea.models"):
        yield "SHARED", "Pass data into common code. Remove the app dependency."
    if source.layer == "tests":
        return
    if source.layer in {"models", "queries", "services"}:
        if target.layer in API_LAYERS or target.belongs_to(*HTTP_MODULES):
            yield "HTTP", "Move HTTP handling to views. Pass explicit values."
    if source.layer == "models" and target.layer in {"queries", "services"}:
        yield "MODEL", "Call services or queries outside model definitions."
    if source.feature and source.layer == "models" and target.belongs_to("tea.models"):
        yield "DISCOVERY", "Use the feature model or a lazy relationship."
    if source.feature and target.feature and source.feature != target.feature:
        if target.layer in {"views", "urls"}:
            yield "FEATURE_VIEW", "Call a public feature function instead of a view."
        if source.feature == "tastings" and target.feature in {
            "sharing",
            "tastings.trash",
        }:
            yield "TASTING_CORE", "Keep trash and sharing outside the tasting core."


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
    for node, role in definitions(tree, aliases):
        if module.layer != role:
            yield Finding(
                location,
                "DEFINITION",
                f"Move {node.name} to {role}.py in its package.",
                fingerprint(f"{type(node).__name__}:{role}:{node.name}"),
                node.lineno,
            )


def inspect_file(path, root, edges):
    relative = path.relative_to(root)
    location = relative.as_posix()
    name = ".".join(relative.with_suffix("").parts[1:]).removesuffix(".__init__")
    module = Module.parse(name)
    package = name if path.stem == "__init__" else name.rpartition(".")[0]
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
            exc.lineno,
        )
        return

    aliases = {}
    for node, alias, target_name in imports(tree, package):
        identity = fingerprint(ast.dump(node) + target_name)
        if alias is None:
            yield Finding(
                location,
                "IMPORT",
                "Correct the relative import.",
                identity,
                node.lineno,
            )
            continue
        if alias.asname or isinstance(node, ast.ImportFrom):
            aliases[alias.asname or alias.name] = target_name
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

    yield from declaration_findings(module, tree, aliases, location)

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
