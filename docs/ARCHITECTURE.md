# Architecture

FundiConnect is a phone-first marketplace for Nairobi that connects customers with verified
electricians, plumbers, and cleaners.

## Front end

- **Stack:** React 18, TypeScript (strict), Vite 6, Tailwind 4, React Router 7, TanStack Query 5.
- **Entry:** `src/main.tsx` → `src/app/App.tsx` (providers) → `src/app/routes.tsx`.
- **Layout:** every page renders inside `AppLayout` (header, footer, toaster, suspense).
  Pages are lazy-loaded so the first paint stays small on mobile data.
- **Auth:** `src/app/auth/AuthContext.tsx` holds the session. `RequireRole` guards routes by role
  and bounces unauthenticated users to `/login?next=…`.
- **Data access:** components never call the backend directly. They use hooks in
  `src/app/hooks/queries.ts`, which wrap the `Api` contract in `src/app/services/api.ts`.

## Backend contract

`src/app/services/api.ts` is the single interface the UI depends on. Two implementations:

| `VITE_API_BACKEND` | File                      | Status                                                                               |
| ------------------ | ------------------------- | ------------------------------------------------------------------------------------ |
| `mock` (default)   | `services/mockApi.ts`     | Complete. In-memory, persisted to `localStorage`, seeded from `data/mockData.ts`.    |
| `supabase`         | `services/supabaseApi.ts` | **Phase 1, not started.** Implement the same interface over `@supabase/supabase-js`. |

Rules the mock enforces and the real backend must keep (already encoded in the SQL migration):

- Only `verified` professionals are visible in search or bookable.
- Booking status transitions follow the state machine in `set_booking_status`. Customers can only
  cancel. Professionals accept, decline, start and complete.
- One review per completed booking, by the customer who booked. Ratings are recomputed by trigger.
- Contact details (phone) are revealed to the customer only after a booking is accepted.

## Database

`supabase/migrations/0001_init.sql` defines profiles, professionals, verification documents,
bookings with an event log, reviews, saved professionals, reports, payments, payouts, and a
notification outbox. Row Level Security is on for every table. PostGIS backs distance search.

## Money flow (Phase 3)

1. Professional marks a job complete with a final price.
2. Customer taps Pay. Backend calls Daraja STK Push. A `payments` row is created as `initiated`.
3. Daraja callback (server-side endpoint, never the browser) marks it `paid` and stores the receipt.
4. A scheduled job pays the professional via B2C minus the platform fee, recorded in `payouts`.

## Notifications (Phase 2)

Booking events insert into `notifications`. A worker sends SMS/WhatsApp via Africa's Talking.
Email is deliberately not a channel; most users will not read it.

## Directory map

```
src/
  lib/            framework-free helpers (format, phone, env)
  app/
    auth/         AuthContext, RequireRole
    components/   shared UI (+ layout/, + generated ui/ from shadcn)
    data/         domain types and seed data
    hooks/        React Query hooks
    pages/        one file per route
    services/     Api contract and implementations
supabase/         SQL migrations
docs/             this folder
```
