# Browser identity isolation

Use a new namespace for each test attempt. Install it on every context in that test.
Reuse the namespace for reauthentication within that attempt. Different providers
retain separate identities. The helper targets only the loopback mock callback.
Do not use it with a production gateway.

Admin catalog changes, password settings, premium grants, provider changes and
unreviewed tests require exclusive access. Publication needs a fresh database
before tests that expect the seeded state. Drain workers before API restarts.

The coordinator must supply namespaces and call the helper. The helper alone
does not enable parallel tests. Check simultaneous gateway logins and account
isolation before enabling any authenticated case.
