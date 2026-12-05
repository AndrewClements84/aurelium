# Architecture and data model

Aurelium is a financial-sector frontend with a deliberately explicit demo data boundary.

```mermaid
flowchart LR
  Fixtures[Typed sample fixtures] --> Domain[Financial domain functions]
  Domain --> Routes[Next.js App Router pages]
  Store[Validated browser workspace] --> Routes
  Routes --> Views[Charts, tables, dialogs]
  Domain --> CSV[GBP CSV exports]
  CI[CI checks and browser tests] --> Export[Static Next.js export]
  Export --> Pages[GitHub Pages]
```

## Source organisation

```text
src/
  app/
    (workspace)/       Shared shell and independently addressable routes
    platform/          Product website rendered at build time
    globals.css        Design tokens, components and responsive layouts
  components/          Focused screen modules and shared visual primitives
  lib/
    data.ts            Typed, deterministic fixtures
    finance.ts         Money, forecast model, filtering and CSV safety
    reports.ts         Export projections and ledger reports
    workspace.tsx      Versioned persistence and review decisions
    finance.test.ts    Domain and persistence boundary tests
e2e/                   Desktop/mobile workflows and accessibility checks
```

## Financial rules

Source ledger amounts are signed integer **GBP pence**. Income is positive and outgoing transactions negative. The three account balances sum to the opening cash position of £2,438,920. Display conversion is a presentation concern; calculation and CSV export use the GBP source.

The sample ledger is a representative subset with its own filter totals. Aggregate cash snapshots are separate fixtures. Pending and scheduled transactions are explicitly labelled; matching-row totals include those statuses. Payment review records are independent requests, not settlement events.

### Forecast model

For month `n` (starting at 1):

```text
revenue[n] = round(46,800,000 × (1 + revenueGrowth / 100)^n)
expense[n] = round(31,250,000 × (1 + expenseGrowth / 100)^n)
timing[1]  = round(46,800,000 × (collectionDays − 30) / 30)
timing[n]  = 0 for n > 1
net[n]     = revenue[n] − expense[n] − timing[n]
cash[n]    = cash[n−1] + net[n]
```

Amounts above are pence. The timing adjustment is a simplified one-off working-capital change. It is not a full accounts-receivable ageing model. Compounding uses bounded JavaScript numbers and rounds each month's source flows to pence; supported bounds stay safely below the integer limit. Monetary display uses explicit compact suffixes to avoid server/browser ICU differences.

The model supports 1–36 months internally; the interface shows January–December 2027. Revenue growth is bounded to −10%–15% **monthly**, expense growth to −5%–10% monthly, and collection days to 15–60. The interface explains the monthly compounding, starting values, buffer, and excluded factors. The baseline is 2% revenue growth, 1% expense growth, and 30-day collections.

## State and persistence

The React workspace provider holds currency, saved assumptions and payment decisions. Draft forecast changes stay within the forecasting screen until explicitly saved. Data is read after hydration, then checked for version, field types, range limits, known payment IDs, unique decisions, valid timestamps and required rejection reasons. Invalid saved data falls back to the original sample workspace.

Storage failures are caught and disclosed. The persisted payload is small, has a size limit, and contains no secrets. Decisions are terminal within the demo session; duplicate decisions for the same payment are ignored. Reset is an explicit, confirmed operation. State is local to the browser profile; concurrent tabs are not a supported collaborative source of truth and do not merge changes.

## Static export decision

**Decision:** use Next.js static export and GitHub Pages for the public demo.

This keeps hosting transparent and supports fast pre-rendered route delivery without API keys or server infrastructure. It also makes the limitations clear: there are no runtime route handlers, database transactions, server sessions, live FX, or authoritative bank balances. Search and filters operate over bounded local data. A real ledger would need server-side pagination, filtering, access control and reconciliation.

The workflow tests a root-mounted build, then creates a second build with the GitHub Pages base path. Navigation uses Next.js links, all routes have trailing slashes, and assets are built for the repository subpath. The container example uses the same exported artefact at the domain root.

## Production extension points

Before handling real financial data, replace fixtures with typed, validated API adapters; add server authentication and tenant-scoped authorisation; move approvals into transactional backend commands with idempotency keys; implement immutable audit storage; and add a server-side ledger and reconciliation model. Review roles must come from a verified session. Payment approval and settlement must remain separate state transitions.

Also introduce observability with sensitive-data redaction, security headers at the serving edge, a content security policy, operational recovery procedures, and legal/compliance review appropriate to the actual service. These are architectural extension points, not claims about the demo's capabilities.
