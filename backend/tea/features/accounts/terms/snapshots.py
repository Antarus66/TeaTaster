"""Read the same immutable notice metadata as the public reader."""

import json
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path


@dataclass(frozen=True, slots=True)
class Notice:
    kind: str
    locale: str
    language: str
    version: str
    digest: str
    effective_at: datetime
    path: str
    requires_acceptance: bool


def _load():
    manifest = json.loads((Path(__file__).parent.parent / "notices.json").read_bytes())
    documents = {}
    for row in manifest["documents"]:
        entry = Notice(
            kind=row["kind"],
            locale=row["locale"],
            language=row["language"],
            version=row["version"],
            digest=row["digest"],
            effective_at=datetime.fromisoformat(row["effectiveAt"]),
            path=row["path"],
            requires_acceptance=row["requiresAcceptance"],
        )
        documents[entry.kind, entry.locale, entry.version] = entry
    return manifest["current"], documents


_CURRENT, _DOCUMENTS = _load()


def notice(kind: str, locale: str, version: str | None = None) -> Notice | None:
    """Use the internal locale. Never substitute missing versions."""
    return _DOCUMENTS.get((kind, locale, _CURRENT if version is None else version))


def current_terms() -> tuple[Notice, ...]:
    return tuple(_DOCUMENTS["terms", locale, _CURRENT] for locale in ("en", "ua", "cs"))


def renewal_required(version: str, current: Notice) -> bool:
    """A later notice cannot waive an earlier mandatory renewal."""
    earlier = notice("terms", current.locale, version)
    if current.requires_acceptance or earlier is None:
        return True
    return any(
        entry.kind == "terms"
        and entry.locale == current.locale
        and entry.requires_acceptance
        and earlier.effective_at < entry.effective_at <= current.effective_at
        for entry in _DOCUMENTS.values()
    )
