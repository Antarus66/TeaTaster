import uuid

from django.conf import settings
from django.utils.timezone import now

from tea.features.collection.models import TeaType
from tea.features.wheels.models import CatalogNode
from tea.features.wheels.seeding import seed

TASTINGS_URL = "/api/v1/tastings/"

PROVIDERS = {
    name: {"APP": {"client_id": "test", "secret": "test"}}
    for name in settings.PROVIDERS
}


def profile(adapter, request, app, token, **kwargs):
    return adapter.get_provider().sociallogin_from_response(
        request,
        {
            "id": "42",
            "sub": "42",
            "login": "pat",
            "name": "Pat Green",
            "first_name": "Pat",
            "last_name": "Green",
            "email": "pat@example.org",
        },
    )


def payload():
    version = seed()
    leaf = CatalogNode.objects.get(seed="lemon")
    return dict(
        draft_id=str(uuid.uuid4()),
        started_at=now().isoformat(),
        wheel=version.pk,
        inline={
            "name": "Tea",
            "type": TeaType.objects.get_or_create(name="Green")[0].pk,
        },
        tracking=True,
        groups=[
            {"number": i, "picks": [str(leaf.id)], "temperature": 82} for i in (1, 5)
        ],
    )


def accepted_member(username):
    """Create an ordinary writer with a real current receipt."""
    from django.contrib.auth.models import User

    from tea.features.accounts.snapshots import notice
    from tea.features.accounts.terms.models import TermsReceipt

    user = User.objects.create_user(username)
    document = notice("terms", "en")
    TermsReceipt.objects.create(
        user=user,
        kind=document.kind,
        version=document.version,
        locale=document.locale,
        digest=document.digest,
    )
    return user
