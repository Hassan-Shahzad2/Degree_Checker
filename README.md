# BlockDegree — Blockchain Degree Attestation

A tamper-proof degree attestation system on a **simulated private blockchain**. Universities issue
digital degrees whose SHA-256 fingerprint is anchored on chain, and employers verify them in about a second,
without phone calls, paperwork or middlemen.

> Built as the Blockchain Security CCP project at **Iqra University** (BSCS).

## Features

**Three role-based portals**

| Portal | What you can do |
| --- | --- |
| 🎓 **Student** | View your on-chain degrees and hashes, request a new attestation, share a one-click verification link with an employer, and see who verified you and when |
| 🏢 **Employer** | Verify a degree by ID or hash, batch-verify up to 50 at once, browse and export the history (CSV), review the fraud log, and run attack simulations (genuine, revoked, forged ID, tampered hash) |
| 🛡️ **Super Admin** | Password-protected (5 attempts, then a 30-second lockout). Issue degrees (real SHA-256 computed in the browser), revoke them, manage universities, students and employers, view analytics, audit logs with filters and CSV export, fraud alerts, smart-contract source, downloadable reports, and reset the demo ledger |

**Under the hood**
- Every issue, revoke and verification adds a block, writes an audit-log entry and is saved in `localStorage`, so the demo keeps its state between visits
- Verification steps mirror the contracts: look up the record in `DegreeContract`, recompute the fingerprint, check revocation, emit `DegreeVerified` / `FraudDetected`
- Share links (`/#/employer/verify?q=DEG001`) open the employer portal and verify automatically
- Dark and light themes, responsive layout with a mobile drawer, and a toast notification for each action

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Motion · Lucide icons · Web Crypto (SHA-256)

The chain, contracts and network are simulated in the browser for demonstration. The Solidity
for `DegreeContract`, `VerifyContract` and `AccessContract` is viewable in the admin portal.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

The admin password can be changed at build time with `VITE_ADMIN_PASSWORD`. This is a front-end demo
gate, not real security.

## Deploy (Render static site)

- **Build command:** `npm install && npm run build`
- **Publish directory:** `dist`

Old links (`user-dashboard.html`, `employer-dashboard.html`, `admin-dashboard.html`) redirect to the new portals.

## Project structure

```
src/
  App.tsx           hash router (#/student, #/employer, #/admin)
  data.ts           seed ledger + contract source
  store.tsx         ledger state, theme, toasts
  lib.ts            hashing, lookup, CSV/report helpers
  ui.tsx            shared UI components
  Shell.tsx         dashboard layout (sidebar, top bar)
  DegreeCard.tsx
  pages/            Landing, Student, Employer, Admin
public/             redirects for the old dashboard URLs
```

## Author

**Muhammad Hassan Shahzad** — [GitHub](https://github.com/Hassan-Shahzad2) · [LinkedIn](https://www.linkedin.com/in/muhammad-hassan-shahzad-182439388)
