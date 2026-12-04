# vidyora-frontend-admin

Vidyora Admin (Control Center): Vite 5, React 18, TypeScript (strict), Tailwind CSS 3.4.
Source of truth: *Vidyora LMS Product & Project Plan v1.0*, chapters 3, 4.5 (screens S-33 to S-45), 6 and 9.15.
Deployed on its own domain (admin.vidyora.com) with stricter security headers. Admin login requires 2FA.
Tokens and tooling mirror `vidyora-frontend`.

## Structure

```
src/
  main.tsx            providers (QueryClient, Toaster); Router and Theme providers are added with the route tree
  app/                router, AdminLayout, guards (RequireAdminRole)
  styles/globals.css  Tailwind layers and light/dark CSS variables
  lib/                api client + endpoints (types generated from OpenAPI), utils, hooks
  components/         ui, layout, charts, tables
  features/           auth, overview, users, channels, moderation, taxonomy, plans, payments,
                      coupons, reports, announcements, audit, settings, staff
  stores/  i18n/  tests/
```

Roles (support < moderator < finance < super) decide which routes are visible; the backend enforces them.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev        # http://localhost:5174, proxies /api to http://localhost:8000
```

## Scripts

`npm run lint` | `typecheck` | `test` | `build` | `e2e` | `gen:api`.

## Conventions

- Use design tokens only (no raw hex or arbitrary values).
- No tokens in localStorage; auth uses httpOnly cookies set by the admin API.
- Conventional Commits. Branches: `feature/ADM-123-short-name`.
