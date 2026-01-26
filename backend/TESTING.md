# Backend Testing

## Prerequisites

- Node.js 18+
- Postgres (recommended via Docker Compose)

Start Postgres (from repo root):

```bash
docker-compose up -d postgres
```

Default DB used by e2e tests (can be overridden):

- `DATABASE_URL=postgresql://cepex_user:cepex_password@localhost:5433/cepex_db`

## Install

From `backend/`:

```bash
npm install
```

## Unit/Module Tests

From `backend/`:

```bash
npm test
```

Watch:

```bash
npm run test:watch
```

Coverage:

```bash
npm run test:cov
```

## E2E Tests

E2E tests use `test/jest-e2e.setup.ts` to set defaults for:

- `NODE_ENV=test`
- `JWT_SECRET=test-jwt-secret`
- `DATABASE_URL` (see above)

Run:

```bash
npm run test:e2e
```

## Notes

- E2E tests clean the DB before/after using `test/utils/clean-db.ts`.
- AI calls are mocked in unit/module tests (e.g. `test/matching/matching.service.spec.ts`).
