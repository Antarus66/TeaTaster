from django.contrib import admin
from django.db import DatabaseError, connection
from django.db.migrations.executor import MigrationExecutor
from django.http import JsonResponse
from django.urls import path


def ready(request):
    try:
        executor = MigrationExecutor(connection)
        pending = executor.migration_plan(executor.loader.graph.leaf_nodes())
        if not pending:
            return JsonResponse({"ready": True})
    except DatabaseError:
        pass
    return JsonResponse({"ready": False}, status=503)


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/v1/ready/", ready),
]
