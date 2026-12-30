# VoltTrace

**EV Charging Grievance & Incident Management System**

*Every charge matters.*

VoltTrace is an industry-oriented demonstration platform for electric vehicle charging networks. Designed around a multi-station operator in Coimbatore, it brings customer feedback, charging incidents, payment grievances and complaint resolution into one structured support workflow.

## Customer portal

- Feedback and charging experience ratings without customer accounts
- Complaint registration with live station selection, categories, evidence and payment concerns
- Private ticket reference and tracking code
- Customer-visible timeline, periodic progress refresh, resolution confirmation and reopening

## Staff operations

- Supabase Auth and server-verified administrator, support and technician roles
- Operational dashboard, complaint queue, assignment, priorities and overdue SLA indicators
- Station management, staff activation and manual incident grouping
- Payment grievance review and demonstration-only refunds
- Restricted private evidence downloads and audited complaint transitions

**Complaint lifecycle:** Submitted → Under review → Assigned → In progress → Resolved → Closed.

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | Svelte 5, SvelteKit, TypeScript |
| UI | Tailwind CSS v4, shadcn-svelte, Lucide |
| Backend | SvelteKit server endpoints, PostgreSQL, Supabase |
| Security | Supabase Auth, RLS, private Storage, server-only credentials |
| Quality | Vitest, Playwright, ESLint, Prettier |

The project uses feature-based modules, typed API contracts, repositories, transactional database functions and reusable UI primitives. The design identity is **Electric Mobility Command Center**: carbon and graphite surfaces with electric mint accents.

## Getting started

The application lives in [volttrace/](volttrace/). Read the [backend engineering handoff](volttrace/docs/backend-handoff.md) for environment variables, database migrations and staff provisioning. Keep all real secrets in the ignored local `.env` file.

From the repository root:

```sh
npm --prefix volttrace ci
npm run dev
```

Or from the inner app directory, use `npm ci` and `npm run dev`.

## Quality checks

```sh
npm run check
npm run lint
npm test
npm run build
```

For browser tests, install Playwright's headless Chromium from the app directory using `npx playwright install chromium --only-shell`.

## Learning archive and development status

The [SQL learning archive](sql/) preserves the original hands-on work. The earlier root [schema checkpoint](supabase/) is historical; the current full learning baseline, additive migrations and rollback-only tests live in [volttrace/supabase/](volttrace/supabase/).

The core customer and staff implementation is present. Hosted HTTP/staff login still require private configuration and verification. Secure polling is used for ticket progress; authenticated Realtime, geographic maps and QR codes, automated SLA escalation, deployment configuration and other production hardening are pending. VoltTrace is a demonstration project: real charger telemetry, actual refunds and external messaging are outside scope.
