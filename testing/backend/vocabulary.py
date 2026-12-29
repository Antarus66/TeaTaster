"""Compare typed entries with the original vocabulary."""

from collections import Counter


def reconcile(nodes, families, descriptors, picks, links, expected):
    by_role = {"category": set(), "leaf": set()}
    for entry in nodes:
        by_role[entry["kind"]].add(entry["id"])
    if len(nodes) != len(by_role["leaf"] | by_role["category"]):
        raise ValueError("Duplicate vocabulary identity")
    for role, records in (("category", families), ("leaf", descriptors)):
        if len(records) != len(by_role[role]) or set(records) != by_role[role]:
            raise ValueError(f"Incorrect {role} identities")
    if set(picks) - by_role["leaf"]:
        raise ValueError("Invalid descriptor pick")
    if any(
        f not in by_role["category"] or d not in by_role["leaf"] for f, d, *_ in links
    ):
        raise ValueError("Invalid ordered link")
    if Counter(links) != Counter(expected):
        raise ValueError("Missing or altered source link")
