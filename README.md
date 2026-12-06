# SmartShop AU (`smart-shop-au`)

$0/month, local-first Australian weekly/fortnightly grocery, 2-cat essentials, and nutrition budget optimizer for a 3-adult + 2-cat household on a $100–$150/fortnight budget.

## Privacy & Medical Boundary
- **100% Local-First:** All budget, pantry, supplement, and health-related notes stay on-device in SQLite (WAL mode) and browser `localStorage`. Zero external analytics or telemetry.
- **Zero Anti-Bot Bypass:** Public catalogue adapters never bypass CAPTCHAs, Cloudflare/Akamai WAFs, or logins.
- **Medical Boundary:** Tracks nutrition, stock, and cost only. Always confirm post-bariatric and recovery supplement choices/dosages with your GP, Accredited Practising Dietitian (APD), or AOD clinician. In an emergency, call **000**.

## Prerequisites
- Node.js `>= 22` (verified on `v24.22.3`)
- npm `>= 10`

## Quick Start
```bash
npm --prefix api install
npm --prefix web install
npm run test
npm run lint
npm run build
```

Run locally:
```bash
npm run dev:api   # http://127.0.0.1:3001
npm run dev:web   # http://127.0.0.1:5173
```

## Phone access

The user service `smartshop.service` serves the built app on `127.0.0.1:4173`; `tailscale serve` shares it tailnet-only at https://elite.goblin-geological.ts.net:8447/. After code changes, run `npm run build`. To stop sharing: `tailscale serve --https=8447 off` and `systemctl --user disable --now smartshop`.
