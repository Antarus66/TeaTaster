from config.feature_flags import is_enabled
from config.flag_keys import PREMIUM_WHEELS
from tea.features.memberships.queries import has_benefit
from tea.features.wheels.models import WheelVersion
from tea.features.wheels.snapshots import iter_leaf_eligibility

from .exceptions import TastingInputError


def _premium_access(user):
    identity = getattr(user, "identity", None)
    return (
        identity
        and has_benefit(identity, "premium_wheels")
        and is_enabled(PREMIUM_WHEELS, subject_id=str(identity.pk))
    )


def validate_submission(data, raw_tracking, *, user=None):
    # Preserve field errors before checking the literal value.
    if type(raw_tracking) is not bool:
        raise TastingInputError("Boolean tracking required")
    if ("tea" in data) == ("inline" in data):
        raise TastingInputError("Choose exactly one tea")
    try:
        version = WheelVersion.objects.select_related("shared", "issuer").get(
            pk=data["wheel"]
        )
    except WheelVersion.DoesNotExist as error:
        raise TastingInputError("Unknown version") from error
    if not version.selectable and not (
        version.premium_option and _premium_access(user)
    ):
        raise TastingInputError("Wheel unavailable for new tastings")
    validate_infusion_numbers(data["groups"], data["tracking"])
    validate_pinned_choices(data["groups"], version.root)


def validate_infusion_numbers(groups, tracking):
    keys = [group.get("number") for group in groups]
    if tracking:
        valid = None not in keys and len(set(keys)) == len(keys)
    else:
        valid = keys == [None]
    if not valid:
        raise TastingInputError("Invalid infusion assignments")


def validate_pinned_choices(groups, root):
    eligible = dict(iter_leaf_eligibility(root))
    for group in groups:
        picked = set(group["picks"])
        if any(str(node) not in eligible for node in picked):
            raise TastingInputError("Pick outside this wheel")
        for node in group.get("intensities", {}):
            if node not in picked or not eligible[str(node)]:
                raise TastingInputError(
                    "Intensity requires an outer aroma in this group"
                )
