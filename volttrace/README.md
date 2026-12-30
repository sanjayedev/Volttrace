# VoltTrace application

The SvelteKit application for the VoltTrace customer and staff portals.

## Run locally

1. Create `.env` from `.env.example`, using the correct Supabase project values.
2. For database setup, staff provisioning, and security details, follow [docs/backend-handoff.md](docs/backend-handoff.md).
3. Install and start:

```sh
npm ci
npm run dev
```

Customer support: `/`. Staff login: `/admin/login`.

## Verify

```sh
npm run check
npm run lint
npm run test:unit -- --run --project server
npm run build
```

To run the browser component tests, install headless Chromium with `npx playwright install chromium --only-shell`, then run `npm test`.

The existing demonstration database has the committed incremental migrations applied. Never commit any actual Supabase secret or tracking credential.
