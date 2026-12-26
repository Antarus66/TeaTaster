"""Observe mixed-version writes waiting on real PostgreSQL locks."""

from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from time import monotonic, sleep

from django.db import connection, connections, transaction
from django.test import TransactionTestCase
from rest_framework.test import APIClient


class ContentionCase(TransactionTestCase):
    def submit(self, path, body=None, method="post", headers=None):
        client = APIClient()
        client.force_authenticate(self.owner)
        return getattr(client, method)(path, body, format="json", **(headers or {}))

    def compete(self, first, second, *, rollback=False):
        ready = Barrier(2, timeout=10)
        worker = []

        def wait_for_first():
            try:
                with transaction.atomic(), connection.cursor() as cursor:
                    cursor.execute("SET LOCAL statement_timeout = '10s'")
                    cursor.execute("SELECT pg_backend_pid()")
                    worker.append(cursor.fetchone()[0])
                    ready.wait()
                    return self.submit(*second)
            finally:
                connections.close_all()

        with ThreadPoolExecutor(1) as pool:
            with transaction.atomic(), connection.cursor() as cursor:
                result = self.submit(*first)
                pending = pool.submit(wait_for_first)
                ready.wait()
                deadline = monotonic() + 5
                while monotonic() < deadline:
                    cursor.execute(
                        "SELECT pg_backend_pid() = ANY(pg_blocking_pids(%s))", worker
                    )
                    if cursor.fetchone()[0]:
                        break
                    if pending.done():
                        pending.result()
                        self.fail("Second writer did not wait for the first")
                    sleep(0.01)
                else:
                    self.fail("Expected contention on the selected row")
                if rollback:
                    transaction.set_rollback(True)
            return result, pending.result(timeout=15)
