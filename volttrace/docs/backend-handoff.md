# VoltTrace backend — development and learning handoff

The public portal and staff operations portal now use genuine Supabase persistence. This branch builds on the student's manually implemented environment, station repository, GET endpoint and complaint validation.

## Local configuration

1. Run commands inside the inner `volttrace` directory.
2. Keep the existing `.env` values for `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`. Add a **server-only** `SUPABASE_SECRET_KEY` (the dashboard's modern `sb_secret_...` key), and generate a separate rate-limit secret:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Store the output as `RATE_LIMIT_SECRET` in `.env`. Do not commit either secret. See `.env.example`.

3. Run `npm ci`, `npm run check`, `npm run test:unit -- --run --project server`, `npm run dev`.
4. Open `/complaints/new`, submit a test issue and retain both returned credentials privately. Use `/track` to view it. Try feedback and payment categories. Do not use real payment details.
5. Staff sign-in is at `/admin/login`. Create a user in Supabase Authentication → Users (choose a strong password, confirm the email), then in the SQL Editor provision that specific identity:

   ```sql
   INSERT INTO public.staff_members(id, display_name, role)
   SELECT id, 'Your Name', 'admin'
   FROM auth.users
   WHERE email = 'your-staff-email@example.com';
   ```

   Replace both placeholders. Use separate users with the `support` or `technician` role for assignment tests. There are no hardcoded staff accounts and no public staff registration page. In the Supabase dashboard disable public signups if this project is dedicated to VoltTrace.

## Database migrations

The original learning tables were created manually in the existing hosted project. The two dated migrations were applied to that project in order; do not rerun them on it. The existing records are retained, and legacy complaints intentionally have no invented tracking code. For a fresh Supabase development database only, run `supabase/baseline.sql` first, then the files under `supabase/migrations` in chronological order. Use your own fictional station records.

`supabase/tests/` contains rollback-only SQL regression exercises. Use a development database. Generated schema types live in `src/lib/server/database.generated.ts`. The nullable RPC parameters are refined separately in `database.ts`.

## Customer API contracts

| Method | API               | Result                               |
| ------ | ----------------- | ------------------------------------ |
| GET    | /api/stations     | Active station array                 |
| POST   | /api/complaints   | Private receipt (201)                |
| POST   | /api/feedback     | Accepted (201)                       |
| POST   | /api/track        | Ticket and customer-visible timeline |
| POST   | /api/track/action | Confirm or reopen a resolved ticket  |

The browser never receives the server key or tracking hash. Complaint registration is an atomic database function; evidence lives in a private bucket with a three-file, 10 MB/file limit and basic format-signature checks. The API bounds request reads, validates inputs, rate-limits across instances, and uses a separate server credential. An unsuccessful write never reports success. Tracking uses a random reference and 256-bit access code, with only its SHA-256 digest stored. Customer progress refreshes every 20 seconds while visible.

## Staff workflow

Staff are verified with Supabase Auth on every protected request, followed by an active role lookup. Access tokens are short-lived and held in HTTP-only cookies; expired users sign in again. Technicians see only their assigned complaints. Operators review complaints, assign technicians, update priority and status, and publish customer-facing timeline messages. Administrators manage stations and staff activation. Payment review supports explicitly simulated refunds. Staff updates lock the record, check an expected version, enforce the lifecycle, and record audit events in a transaction. Evidence downloads require staff authorization and use a short-lived signed URL.

The dashboard reports counts, overdue SLA items, customer ratings, open payments, and supports manual incident grouping at a station.

## Remaining production gates

- End-to-end hosted HTTP verification requires the user's private server key and a real provisioned staff account. SQL transaction tests and mocked service tests are not equivalent to that verification.
- Secure polling is intentionally used instead of exposing private tickets through a public Realtime subscription. Private authenticated Realtime is still a milestone.
- Configure the chosen deployment adapter and proxy/body-size limits (up to 32 MB for multipart), HTTPS, trusted client address forwarding, monitoring, backups, and secret rotation.
- Add complaint submission idempotency and a scheduled reconciliation job for orphaned private evidence, full image decoding/malware scanning, retention policies, pagination/search beyond the latest 100 complaints, and automated SLA escalation. Station geographic coordinates, maps and QR labels remain separate.
- No live refunds, charger telemetry, or external messaging integrations are performed.

## Advanced learning assessment

Explain why table grants and RLS are separate; why a privileged key stays on the server; how the atomic register function avoids partial database records; why storage requires compensation; how an optimistic timestamp and row lock prevent lost updates; why a high-entropy access code can be SHA-256 hashed; and how rate limiting, state transitions and audit history are enforced. Modify a small separate API-only application to demonstrate each concept independently.
