from django.db import DatabaseError, connection
from django.db.migrations.executor import MigrationExecutor


def database_is_ready():
    try:
        executor = MigrationExecutor(connection)
        return not executor.migration_plan(executor.loader.graph.leaf_nodes())
    except DatabaseError:
        return False
