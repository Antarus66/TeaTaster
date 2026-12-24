"""Find copied implementations, unsupported reuse and policy drift."""

import ast
from collections import defaultdict
from dataclasses import dataclass
from pathlib import Path

from boundaries import Module, imports, qualified
from contracts import Finding, Stage, fingerprint

FUNCTION = ast.FunctionDef | ast.AsyncFunctionDef
HELPER = FUNCTION | ast.ClassDef
IMPORT = ast.Import | ast.ImportFrom
POLICIES = {
    "PROVIDER_INVENTORY": "Use one provider inventory for settings and preflight.",
    "GITHUB_SELECTION": "Share the local GitHub adapter decision in accounts.",
    "SHARE_REVISION": "Generate a new revision in one sharing operation.",
}


def module_from_path(relative):
    name = ".".join(relative.with_suffix("").parts[1:]).removesuffix(".__init__")
    package = name if relative.stem == "__init__" else name.rpartition(".")[0]
    return Module.parse(name), package


@dataclass(frozen=True)
class Source:
    path: str
    tree: ast.Module
    module: Module
    package: str


def raise_walk_error(error):
    # Path.walk otherwise skips unreadable directories.
    raise error


def source_paths(root):
    migrations = root / "backend/tea/migrations"
    for name in ("backend", "testing/backend"):
        for folder, directories, files in (root / name).walk(on_error=raise_walk_error):
            directories.sort()
            if folder == migrations:
                directories.clear()
                continue
            for file in sorted(files):
                if file.endswith(".py"):
                    yield folder / file


def production(path):
    return (
        path.parts[0] == "backend"
        and "tests" not in path.parts
        and path.stem != "tests"
        and not path.stem.startswith("test_")
        and not path.stem.endswith("_test")
    )


def duplicate_bodies(sources):
    groups = defaultdict(list)
    for source in sources:
        for node in ast.walk(source.tree):
            if not isinstance(node, FUNCTION):
                continue
            body = node.body[1:] if ast.get_docstring(node) is not None else node.body
            if len(body) >= 5:
                syntax = ast.dump(ast.Module(body=body, type_ignores=[]))
                # Verify equality even when two fingerprints collide.
                identity = fingerprint(syntax)
                groups[identity, syntax].append((source.path, node.lineno))

    for (identity, _), sites in groups.items():
        if len(sites) > 1:
            correction = f"Consolidate copies of body {identity[:12]} in one owner."
            for path, line in sites:
                yield Finding(path, "DUPLICATE_BODY", correction, identity, line)


def bindings(tree, package):
    for node, alias, target in imports(tree, package):
        if alias and (alias.asname or isinstance(node, ast.ImportFrom)):
            yield alias.asname or alias.name, target


def references(node, package, names):
    """Include explicit imports and qualified uses of module imports."""
    if isinstance(node, HELPER):
        names = names.copy()
    if isinstance(node, IMPORT):
        for alias, target in bindings(node, package):
            names[alias] = target
            yield target
    elif isinstance(node, ast.Name | ast.Attribute) and isinstance(node.ctx, ast.Load):
        yield qualified(node, names)
    for child in ast.iter_child_nodes(node):
        yield from references(child, package, names)


def shared_edges(source, dependencies, helpers):
    """Keep consumers of unrelated helpers in one module separate."""
    top = source.tree.body
    names = {}
    for statement in top:
        if isinstance(statement, IMPORT):
            names.update(bindings(statement, source.package))
    for alias, target in names.items():
        dependencies[f"{source.module.name}.{alias}"] = {target}

    definitions = [n for n in top if isinstance(n, HELPER)]
    names.update({n.name: f"{source.module.name}.{n.name}" for n in definitions})
    for node in definitions:
        symbol = names[node.name]
        dependencies[symbol] = set(references(node, source.package, names))
        if not node.name.startswith("_"):
            helpers[symbol] = source.path, node


def consumers(sources):
    dependencies = {}
    helpers = {}
    callers = defaultdict(set)
    for source in sources:
        if source.module.shared:
            shared_edges(source, dependencies, helpers)
        elif source.module.feature:
            callers[source.module.feature].update(
                references(source.tree, source.package, {})
            )

    owners = defaultdict(set)
    for feature, pending in callers.items():
        visited = set()
        while pending:
            symbol = pending.pop()
            if symbol in visited:
                continue
            visited.add(symbol)
            if symbol in helpers:
                owners[symbol].add(feature)
            pending.update(dependencies.get(symbol, ()))

    for symbol, (path, node) in helpers.items():
        yield path, node, owners[symbol]


def shared_findings(sources):
    for path, node, features in consumers(sources):
        if len(features) >= 2:
            continue
        if features:
            correction = f"Move this helper to {next(iter(features))}, its only caller."
        else:
            correction = "Remove the unused helper or move it to its owning feature."
        identity = fingerprint(f"{type(node).__name__}:{node.name}")
        yield Finding(path, "COMMON_CONSUMERS", correction, identity, node.lineno)


def github_selection(node, aliases):
    if not isinstance(node, ast.BoolOp) or not isinstance(node.op, ast.And):
        return False
    flag = any(
        qualified(value, aliases).split(".")[-1] == "LOCAL_GITHUB_CALLBACK"
        for value in node.values
    )
    return flag and any(
        isinstance(value, ast.Compare)
        and isinstance(value.ops[0], ast.Eq)
        and any(
            isinstance(operand, ast.Constant) and operand.value == "github"
            for operand in (value.left, value.comparators[0])
        )
        for value in node.values
    )


def assigned_names(node):
    if isinstance(node, ast.Assign):
        targets = node.targets
    elif isinstance(node, ast.AnnAssign):
        targets = [node.target]
    elif isinstance(node, ast.keyword):
        return {node.arg}
    else:
        return set()
    return {
        qualified(target, {}).split(".")[-1]
        for target in targets
        if isinstance(target, ast.Name | ast.Attribute)
    }


def policy(node, aliases):
    if github_selection(node, aliases):
        return "GITHUB_SELECTION"
    names = assigned_names(node)
    if not names:
        return None
    value = node.value
    if "PROVIDERS" in names and isinstance(value, ast.Tuple | ast.List | ast.Set):
        return "PROVIDER_INVENTORY"
    if (
        "share_revision" in names
        and isinstance(value, ast.Call)
        and qualified(value.func, aliases) in {"uuid.uuid4", "uuid4"}
    ):
        return "SHARE_REVISION"
    return None


def policy_findings(sources):
    sites = defaultdict(list)
    for source in sources:
        aliases = dict(bindings(source.tree, source.package))
        for node in ast.walk(source.tree):
            if rule := policy(node, aliases):
                sites[rule].append((source.path, node))

    for rule, locations in sites.items():
        if len(locations) > 1:
            for path, node in locations:
                yield Finding(
                    path, rule, POLICIES[rule], fingerprint(ast.dump(node)), node.lineno
                )


def check(root: Path) -> list[Stage]:
    findings = []
    sources = []
    location = "backend"
    try:
        for path in source_paths(root):
            relative = path.relative_to(root)
            location = relative.as_posix()
            content = path.read_bytes()
            try:
                tree = ast.parse(content)
            except SyntaxError as error:
                findings.append(
                    Finding(
                        location,
                        "SYNTAX",
                        "Correct Python syntax.",
                        fingerprint(content),
                        error.lineno or 1,
                    )
                )
                continue
            sources.append(Source(location, tree, *module_from_path(relative)))
    except OSError as error:
        if error.filename and Path(error.filename).is_relative_to(root):
            location = Path(error.filename).relative_to(root).as_posix()
        message = f"Check {location}. {type(error).__name__}."
        return [Stage("principles", "blocked", (message,))]

    findings.extend(duplicate_bodies(sources))
    application = [s for s in sources if production(Path(s.path))]
    findings.extend(shared_findings(application))
    findings.extend(policy_findings(application))
    findings.sort(key=lambda item: item.order)
    return [
        Stage("principles", "fail" if findings else "pass", findings=tuple(findings))
    ]
