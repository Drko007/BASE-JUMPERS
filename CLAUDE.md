# FundiConnect

Phone-first services marketplace for Nairobi. React 18 + TypeScript + Vite + Tailwind 4.

## Working here

- Run `npm run check` before declaring work done. CI runs the same.
- UI never imports `services/index.ts` directly; use hooks in `src/app/hooks/queries.ts`.
- Backend behaviour lives in the `Api` contract (`src/app/services/api.ts`). Change the contract, the
  mock, and the SQL migration together.
- Money is always integer KES. Format with `formatKES`. Dates render in Africa/Nairobi via `lib/format`.
- Phone numbers are stored E.164 (`+2547…`). Normalise with `lib/phone`.
- `src/app/components/ui/` is generated shadcn code; do not hand-edit.

## Status

See `docs/PRODUCTION_CHECKLIST.md` for what is done and what is next.
