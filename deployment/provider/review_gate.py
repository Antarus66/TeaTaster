"""Join the protected GitHub build to fresh, independently reviewed source pins."""

from datetime import datetime, timezone
from math import ceil

from builds import selected
from dispatch import verified_tip
from github_reader import WORKFLOWS
from release import digest


def refresh(github, revision, through, read_sources):
    """Use a separate read-only GitHub identity and a protected pin-reader channel."""
    if type(through) is not int or set(github.pins) != WORKFLOWS:
        raise ValueError("Invalid review settings")
    limit = datetime.fromtimestamp(through, timezone.utc)

    def verify():
        for side in ("tea-prepare", "tea-admission"):
            if verified_tip(github, side) != revision:
                raise ValueError("Release tip advanced")
        return selected(github, revision, datetime.now(timezone.utc), through=limit)

    build, completion = verify()
    after = ceil(completion.timestamp())
    pins = read_sources(revision=revision, after=after, through=through)
    if (
        set(pins) != {"through", "review_version", "targets"}
        or pins["through"] != through
        or verify() != (build, completion)
    ):
        raise ValueError("Build or review changed")
    return pins | dict(
        workflows=dict(github.pins), revision=revision, ci_sha256=digest(build)
    )
