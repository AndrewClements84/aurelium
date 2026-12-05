<div align="center">

# Aurelium

**Financial clarity, beautifully simple.**

A financial-sector treasury workspace for cash visibility, scenario planning, and thoughtful payment review.

[Explore the app](https://andrewclements84.github.io/aurelium/) · [Meet the platform](https://andrewclements84.github.io/aurelium/platform/) · [Architecture](docs/architecture.md)

[![Quality & Deploy](https://github.com/AndrewClements84/aurelium/actions/workflows/quality-and-deploy.yml/badge.svg)](https://github.com/AndrewClements84/aurelium/actions/workflows/quality-and-deploy.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-252735?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-7460cf?logo=typescript&logoColor=white)
[![MIT](https://img.shields.io/badge/license-MIT-28745b)](LICENSE)

![Aurelium treasury dashboard](docs/screenshots/overview.png)

</div>

Aurelium brings the financial picture into focus: where cash sits, how it moves, what a different future could look like, and which payments need attention. A responsive product interface sits alongside a dedicated marketing experience.

## Explore the workspace

| Area                   | What you can do                                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Overview**           | Inspect cash positions, switch chart periods, explore account allocations and open account or transaction details.                               |
| **Transactions**       | Combine counterparty search, status, direction and account filters; sort, paginate, inspect references and export exactly the matching rows.     |
| **Forecasting**        | Adjust monthly revenue growth, expense growth and collection timing; compare against a baseline; save a scenario and export monthly projections. |
| **Payment reviews**    | Inspect payment details, confirm an approval or reject with a required reason; revisit decisions and their timestamps.                           |
| **Reports & activity** | Export cash snapshots, the source ledger, saved forecasts and payment review logs; inspect recent workspace events.                              |
| **Platform**           | Explore a separate product website with consistent branding, typography and navigation into the app.                                             |

Keyboard navigation, native modal focus management, a Ctrl/⌘ K command palette, accessible table alternatives, reduced-motion support, and fixed-rate GBP/USD/EUR display preferences are part of the experience.

## Run locally

Use Node.js 22.12 or newer (the repository uses Node 22).

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

To serve the production export:

```bash
npm run build
npm start
```

No account, API key, external font request, or environment secret is needed. `NEXT_PUBLIC_BASE_PATH` is optional and defaults to an empty string. GitHub Pages builds use `/aurelium`.

## Quality checks

```bash
npm run format:check
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

- **Domain tests:** account reconciliation, cash conservation, collection timing, sensitivity, input bounds, combined ledger filters, CSV formula-injection protection and corrupt-state recovery.
- **Browser tests:** desktop and phone workflows for search, exports, scenario persistence, review confirmation, rejection reasons, audit entries, preference recovery, workspace reset and keyboard navigation.
- **Accessibility:** axe-core checks against WCAG A/AA rules on every route and important dialogs, plus explicit overflow and focus-return checks. Automated checks are a useful baseline; they do not establish full WCAG conformance.
- **Delivery:** CI checks formatting, types, tests, the production dependency audit, build and browser workflows before publishing. Official Actions are pinned to commit SHAs; Dependabot maintains dependencies and Actions.

## Engineering decisions

- **Next.js App Router** pre-renders each route into a portable static export. Interactive features are scoped to client components; product content and route metadata are server-rendered at build time.
- **A small, typed financial domain** owns integer-pence arithmetic, forecast validation, filters and CSV encoding. Calculation rules are independent of chart rendering.
- **A validated persistence boundary** restores a versioned browser-local workspace and safely recovers from malformed or unsupported stored data. Storage failures fall back to session-only state with a visible notice.
- **Explicit financial scope** separates aggregate cash snapshots, the representative transaction subset, scenario projections and payment-review decisions. Review decisions do not settle money or silently change balances.
- **A deliberate static deployment** makes the public demo fast, inexpensive to host and easy to inspect. Real banking connections, authentication and authoritative approvals require a backend; the current app does not pretend to supply them.

See [architecture and data model](docs/architecture.md), [deployment](docs/deployment.md), and [accessibility](docs/accessibility.md) for details and trade-offs.

## Demo data and boundaries

All financial values, accounts, workspace identities and counterparties are illustrative. The snapshot is dated 5 December 2026. The ledger contains 36 representative transactions and is not a complete reconciliation of the aggregate monthly data. Fixed display rates (£1 = $1.27 = €1.18) are sample rates, not market quotes. Exports retain source GBP values.

Forecasts are deterministic illustrations of supplied assumptions, not predictions or financial advice. There is no authentication, bank connection, payment execution or shared server state. Scenarios, preferences and review decisions are saved only in the current browser profile and can be reset in Workspace settings. The demo audit trail is not tamper-resistant.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow, [SECURITY.md](SECURITY.md) for reporting a vulnerability, and [LICENSE](LICENSE) for the MIT licence. Font and icon assets retain their respective upstream licences.
