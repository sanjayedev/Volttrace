# VoltTrace

EV charging grievance and incident management for a demonstration charging network in Coimbatore.

- Public customer portal: feedback, complaint registration, optional evidence, payment concerns, private ticket tracking and resolution confirmation.
- Staff operations: authenticated role-based complaint management, technician assignment, priority/SLA monitoring, station management, incident grouping, audit history and simulated refunds.
- Stack: Svelte 5, SvelteKit, TypeScript, Tailwind CSS v4, Supabase and PostgreSQL.

The application lives in [volttrace/](volttrace/). Read the [backend setup and handoff](volttrace/docs/backend-handoff.md) before running it. Keep secrets in the ignored local `.env` file.

From the repository root:

```sh
npm --prefix volttrace ci
npm run dev
```

Run `npm run check`, `npm run lint`, `npm test` and `npm run build` from the repository root or app directory. Browser tests need Playwright's headless Chromium (`npx playwright install chromium --only-shell` from the app directory).

This is a demonstration project; production release gates and remaining integrations are documented explicitly.
