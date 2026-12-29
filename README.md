# VoltTrace

**EV Charging Grievance & Incident Management System**

*Every charge matters.*

VoltTrace is an industry-oriented demonstration platform for electric vehicle charging networks. Designed around a multi-station operator in Coimbatore, it brings customer feedback, charging incidents, payment grievances and complaint resolution into one structured support workflow.

## Project objectives

- Give customers a low-friction support experience without account registration.
- Collect actionable reports linked to charging stations and issue categories.
- Enable secure ticket tracking and transparent resolution updates.
- Help operational teams identify recurring incidents, prioritize work and improve service reliability.
- Establish a maintainable, testable foundation for secure backend integration.

## Customer portal

The responsive, feedback-first customer interface includes:

- Charging experience ratings and feedback
- Complaint registration and station selection
- Charging equipment and station issue categories
- Payment grievance forms and optional evidence attachments
- Ticket tracking with a private access code
- A six-stage complaint progress view

The frontend is implemented. Persistence, authentication, evidence storage and live updates require the backend integration currently under development. No simulated successful submissions are presented as real records.

## Planned administration portal

- Staff authentication and role-based access
- Complaint assignment, prioritization and escalation
- SLA monitoring and resolution history
- Charging station management
- Payment grievance management and demonstration-only refund processing
- Incident grouping, audit logs and customer satisfaction analytics

## Complaint lifecycle

Submitted → Under review → Assigned → In progress → Resolved → Closed

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | Svelte 5, SvelteKit, TypeScript |
| UI | Tailwind CSS v4, shadcn-svelte, Lucide |
| Planned backend | SvelteKit server endpoints, Supabase, PostgreSQL |
| Planned integrations | Supabase Auth, Storage, Realtime; Leaflet and OpenStreetMap |
| Quality | Vitest, Playwright, ESLint, Prettier |

The project uses feature-based modules, typed frontend API contracts, reusable UI primitives and separate public routes. The design identity is **Electric Mobility Command Center**: carbon and graphite surfaces with electric mint accents.

## Development status

| Milestone | Status |
| --- | --- |
| Project setup and design system | Implemented |
| Public customer portal | Implemented, pending backend |
| Feedback, complaint and tracking API contracts | Defined |
| Database and public API endpoints | Next milestone |
| Staff portal, real-time updates and incident management | Planned |
| Payment resolution and analytics | Planned |

VoltTrace is a demonstration project, not a live charging network. Real charger telemetry, actual refunds and external messaging are outside the initial scope.

## Getting started

The SvelteKit app lives in `volttrace/`. From the repository root:

```sh
npm --prefix volttrace ci
npm run dev
```

If you are already in the inner app directory, use `npm ci` and `npm run dev`.

## Quality checks

```sh
npm run check
npm run lint
npm test
npm run build
```

For browser tests, install Playwright's headless Chromium once from the app directory using `npx playwright install chromium --only-shell`.

## Backend integration

See the [backend engineering handoff](volttrace/docs/backend-handoff.md) for endpoint contracts, acceptance criteria and the database implementation roadmap.
