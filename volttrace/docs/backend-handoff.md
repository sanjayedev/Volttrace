# VoltTrace backend training handoff

The public frontend is ready to integrate. There are deliberately no database migrations, server endpoints, authentication implementations, fake tickets or simulated successful submissions in this milestone.

## First assignment: charging stations

Design a PostgreSQL table for charging stations, with a unique primary key, name, locality, active state and creation time. Decide which fields are mandatory. Create the migration yourself, then insert clearly labelled fictional demonstration records. In SvelteKit, implement the server-only data access and the endpoint below.

Acceptance criteria:

- Only active stations are returned to the public portal.
- The response follows the exact contract; an empty array is valid.
- Database credentials and privileged keys never reach the client.
- Database errors return a controlled response without exposing internal details.
- Once complete, station selection works on both customer forms.

## API contracts

All API routes return JSON. Use application/json response content type and suitable HTTP status codes. No customer session or account required for these public routes.

| Method | Path            | Request                 | Successful response |
| ------ | --------------- | ----------------------- | ------------------- |
| GET    | /api/stations   | None                    | StationOption[]     |
| POST   | /api/feedback   | JSON: FeedbackInput     | { accepted: true }  |
| POST   | /api/complaints | multipart/form-data     | TicketReceipt       |
| POST   | /api/track      | JSON: TicketCredentials | TicketDetails       |

The shared types and enums live in src/lib/features/support/contracts.ts. The browser client is in src/lib/features/support/api.ts.

Complaint multipart fields: stationId, category, subject, description, optional email, evidence (repeated image files), and paymentReason plus optional transactionReference when category is payment.

Return a new unpredictable private access code with the ticket reference only at creation; store a secure hash of the credential on the server. Require both credentials for tracking and never expose the code in the URL, response logs or staff UI. For invalid ticket credentials return a generic 403, avoiding account or ticket enumeration. Set Cache-Control: no-store on private responses.

Backend validation, rate limiting, content verification, upload quotas, private evidence storage, RLS, idempotency and auditing must be enforced server-side. The browser input checks are not a security boundary. Do not expose staff actions or database service-role credentials publicly.

Reopening, resolution confirmation, refunds and realtime subscriptions will get separate contracts in subsequent milestones. The current tracking view has manual refresh only.

## Frontend debugging exercise 01

Work on a separate training branch. The real UI should stay working.

Open src/lib/components/layout/Header.svelte and inspect the navigation item route IDs, the resolve helper and the aria-current expression.

Imagine the navigation item for feedback accidentally uses '/feedback' rather than '/(public)/feedback'. Explain why TypeScript rejects that route in this project, how a route group affects the URL, and how to correct the code. Verify with npm run check.

Bonus: if you changed menuOpen from $state(false) to a plain let, describe what would happen to the mobile navigation and why.
