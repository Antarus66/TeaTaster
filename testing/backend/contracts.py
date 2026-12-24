"""Small, immutable interfaces shared by the backend checks."""

from dataclasses import dataclass
from hashlib import sha256
from pathlib import PurePosixPath
from typing import Literal


def fingerprint(source: str | bytes) -> str:
    """Identify exact syntax, text or file bytes without storing data."""
    if isinstance(source, str):
        source = source.encode()
    return sha256(source).hexdigest()


@dataclass(frozen=True)
class Finding:
    path: str
    rule: str
    correction: str
    identity: str
    line: int | None = None

    def __post_init__(self):
        if not all(
            isinstance(value, str) and value.strip()
            for value in (self.path, self.rule, self.correction, self.identity)
        ):
            raise ValueError("Supply the path, rule, correction and identity.")
        path = PurePosixPath(self.path)
        if path.is_absolute() or ".." in path.parts or path.as_posix() != self.path:
            raise ValueError("Use a repository-relative path.")
        if self.line is not None and (type(self.line) is not int or self.line < 1):
            raise ValueError("Use a positive source line.")

    @property
    def key(self):
        return self.path, self.rule, self.identity

    @property
    def order(self):
        return self.path, self.line or 0, self.rule, self.identity


@dataclass(frozen=True)
class Stage:
    name: str
    outcome: Literal["pass", "fail", "blocked"]
    diagnostics: tuple[str, ...] = ()
    findings: tuple[Finding, ...] = ()

    def __post_init__(self):
        if not self.name.strip() or self.outcome not in {"pass", "fail", "blocked"}:
            raise ValueError("Specify a stage and a valid outcome.")
        if not isinstance(self.diagnostics, tuple) or not all(
            isinstance(item, str) and item.strip() for item in self.diagnostics
        ):
            raise ValueError("Use a tuple of messages.")
        if not isinstance(self.findings, tuple) or not all(
            isinstance(item, Finding) for item in self.findings
        ):
            raise ValueError("Use a tuple of findings.")
        if self.findings and self.outcome != "fail":
            raise ValueError("Only a failed check can report source findings.")
        if self.outcome != "pass" and not (self.findings or self.diagnostics):
            raise ValueError("Explain each failed or blocked stage.")
