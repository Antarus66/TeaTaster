"""Register the admin pages in their original order."""

from django.contrib import admin

from .features.collection.admin import register_collection
from .features.tastings.admin import register_tastings
from .features.wheels.admin import register_catalog, register_versions

register_catalog(admin.site)
register_collection(admin.site)
register_tastings(admin.site)
register_versions(admin.site)
