# FundiConnect

A phone-first marketplace connecting Nairobi homeowners and tenants with verified electricians,
plumbers, and cleaners.

## Quick start

```bash
nvm use            # Node 20
npm install
npm run dev        # http://localhost:5173
```

No backend is needed. The app runs against an in-browser mock backend by default. Sign in with one
of the demo numbers shown on the login page; the one-time code is displayed on screen.

| Role         | Phone        |
| ------------ | ------------ |
| Customer     | 0712 000 001 |
| Professional | 0712 000 002 |
| Admin        | 0712 000 009 |

To reset demo data, clear the `fundiconnect.mock.*` key in localStorage.

## Scripts

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Vite dev server                                |
| `npm run build`     | Production build to `dist/`                    |
| `npm run typecheck` | `tsc --noEmit`                                 |
| `npm run lint`      | ESLint                                         |
| `npm run test`      | Vitest                                         |
| `npm run check`     | typecheck + lint + test + build (what CI runs) |

## Configuration

Copy `.env.example` to `.env.local`. All variables are optional in mock mode.

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Production checklist for Kenya](docs/PRODUCTION_CHECKLIST.md)
- [Database schema](supabase/migrations/0001_init.sql)

## Origin

The UI started as a Figma Make export. See `ATTRIBUTIONS.md`.
