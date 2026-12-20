# Tasks

## 1. Repository layout

- [x] 1.1 Move the complete Next.js build context into frontend/ and update ignore rules. Build from the new path and rerun frontend tests.
- [x] 1.2 Create backend/ with locked Python dependencies and environment-based settings. Run Django checks and migrate a clean PostgreSQL test database.

## 2. Compose stack

- [x] 2.1 Wire database health, dedicated migration job, durable volume, app services and same-origin routing. Test readiness before and after a database outage.
- [ ] 2.2 Publish OpenAPI, Swagger UI and ReDoc. Validate the generated schema and load both views against the running stack.
- [ ] 2.3 Update example configuration, root startup and test instructions. Rehearse docker compose up --build on a clean checkout and confirm a fixture survives recreation with the same volume.
