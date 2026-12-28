# Local admin runbook

## Start

```bash
npm install
npm run dev -- --port 5174 --strictPort
```

Staff sign-in requires 2FA. The admin app proxies `/api` to the backend.

## Accessibility

```bash
npx playwright test
```

The suite checks login keyboard order, the skip link, table header `scope`, and dialog focus. axe-core is not installed in this app; add it only with team approval if a zero-critical axe gate is required in CI.
