# Tea Taster

This is a simple pet-project for learning React.js.

![Tea taster screenshot](tea-taster-screenshot.png "Tea taster screenshot")


A project represents an aroma circle for Tea Ceremony. The circle is displayed as an interactive
zoomable React SVG wheel with D3 arc geometry and bilingual concentric rings where a user can navigate through aroma categories and pick aromas he
can feel while tasting a Chinese tea.

## Features

- Authentication with OAuth2 via Github, Google, Facebook
- i18n with EN and UA locales
- Interactive Aroma diagram
- List of picked aromas below

## Development

Copy `.env.example` to `.env` and set your own secrets. Run `docker compose up --build` at the repository root. Open http://localhost:8080. The migration job runs after PostgreSQL becomes healthy. Recreate with `docker compose down && docker compose up -d` to retain the named volume. Use `docker compose exec api python manage.py createsuperuser` for /admin/. This loopback stack uses development defaults. Outside development require HTTPS, DEBUG=0 and explicit hosts and secrets.

Check /api/v1/ready/ for database and migration readiness. Development serves /api/v1/schema/, /api/v1/swagger/ and /api/v1/redoc/.

```sh
docker compose exec api python manage.py test
docker compose exec api python manage.py spectacular --validate --fail-on-warn
cd frontend # Node 24
npm ci
npm run lint && npm run typecheck && npm test && npm run build
npx playwright install chromium --only-shell
BASE_URL=http://localhost:8080 npm run browser
```

Register one callback per provider on the gateway origin. Use
`/accounts/github/login/callback/`, `/accounts/google/login/callback/` and
`/accounts/facebook/login/callback/`. Set the corresponding ID and secret before starting. Sessions from the former NextAuth service require fresh login.

For browser tests with simulated provider responses, use a separate disposable project on loopback. Never deploy this test override. From the repository root run

```sh
PORT=8321 docker compose -p teatest -f compose.yaml -f compose.test.yaml up -d --build
cd frontend
MOCK_OAUTH=1 BASE_URL=http://127.0.0.1:8321 npm run browser
```

The migration job runs `python manage.py seed_wheel` from frozen backend/tea/seed files. Repeating it preserves existing IDs and subsequent edits.

## Local recovery

A started tasting stays in localStorage on this browser until saved or explicitly replaced. Browser tools and other people using this browser profile can read local data, including notes. Signing out hides account drafts in the app. Clearing browser data removes them. Use HTTPS or localhost with Web Locks and available storage. If a write fails, keep the page open, free space and retry. A loaded wheel works offline. Initial loading, login and database saves need a connection. There is no background synchronization.

For the publication journey, create a superuser named `browser-admin` only in the disposable test project and supply its password to Playwright through `TEST_ADMIN_PASSWORD`. This extra journey renames and retires Lemon, restores it, and leaves the immutable test versions in that database. The test override substitutes provider responses only. Login redirects, callback state, Django sessions, owner checks and CSRF run through the gateway.
