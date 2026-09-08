# Production readiness checklist (Kenya)

Tick items as they land. Items marked **[legal]** need counsel or a regulator, not just code.

## Phase 0 — Hygiene ✅ (this pass)

- [x] TypeScript strict, ESLint, Prettier, Vitest, CI on GitHub Actions
- [x] Unused dependencies removed; route-level code splitting
- [x] Shared layout, error boundary, route error page
- [x] `Api` contract + mock backend with persistence
- [x] Phone OTP sign-in flow (mock), role-based route guards
- [x] Booking lifecycle, reviews, saved professionals, reports, admin actions all wired
- [x] KES formatting, Nairobi timezone, +254 phone normalisation
- [x] Database schema with RLS drafted

## Phase 1 — Backend & auth

- [ ] Create Supabase project in a nearby region; apply `supabase/migrations/0001_init.sql`
- [ ] Implement `services/supabaseApi.ts` against the `Api` contract; switch `VITE_API_BACKEND`
- [ ] Phone OTP via Supabase Auth with an SMS hook to Africa's Talking (or Twilio)
- [ ] Storage buckets: `avatars`, `portfolio` (public), `booking-images`, `verification-docs` (private)
- [ ] Admin role assigned via SQL only, never from the client
- [ ] Rate-limit OTP requests per phone and per IP

## Phase 2 — Core marketplace

- [ ] Geocode professional and booking locations; Google Maps Platform key restricted by referrer
- [ ] Map view on search using `search_professionals` RPC
- [ ] Booking image upload to storage with client-side resize
- [ ] SMS/WhatsApp notifications for: new request, accepted, declined, started, completed, review reminder
- [ ] Reveal professional phone to the customer only after acceptance
- [ ] Professional onboarding wizard: skill, services, rate, location, documents

## Phase 3 — Payments (M-Pesa)

- [ ] Safaricom Daraja app: sandbox then Go-Live (needs registered business, KRA PIN, paybill/till)
- [ ] Server-side STK Push + callback endpoint (Supabase Edge Function or small Node service)
- [ ] Idempotent callback handling; reconcile daily against Daraja transaction status API
- [ ] B2C payouts to professionals; decide commission percentage and VAT treatment **[legal]**
- [ ] Refund path for cancelled-after-payment bookings

## Phase 4 — Trust & safety

- [ ] Verification queue with document viewer (National ID, DCI Certificate of Good Conduct, EPRA licence for electricians)
- [ ] Document expiry reminders
- [ ] Dispute workflow with SLA; suspend + reinstate audit log
- [ ] Block a professional from booking their own profile; rate-limit bookings per customer

## Phase 5 — Launch readiness

- [ ] Register as data controller with the Office of the Data Protection Commissioner **[legal]**
- [ ] Privacy policy and terms reviewed by counsel; consent checkbox at sign-up **[legal]**
- [ ] Data retention policy for ID documents and phone numbers
- [ ] Sentry (errors) + Plausible/PostHog (product analytics)
- [ ] Lighthouse on a throttled 3G profile; budget: < 200 KB JS on first load
- [ ] Replace Unsplash/pravatar hot-links with own storage/CDN
- [ ] PWA: service worker with offline shell (vite-plugin-pwa)
- [ ] Remove `noindex` from `index.html` and `Disallow` from `robots.txt`
- [ ] Support channel on WhatsApp; escalation rota
- [ ] Pilot: 3 to 5 Nairobi neighbourhoods, 20 to 30 verified professionals, before wider rollout
