class DraftConflictError(Exception):
    """The owner already saved a different request for this draft."""


class TastingInputError(Exception):
    """The proposed operation violates a tasting rule."""
