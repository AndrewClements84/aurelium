# Contributing

Use Node 22 and install from the lockfile with `npm ci`. Create a focused branch, keep source values in integer GBP pence, and keep calculation rules outside presentation components.

Before opening a pull request, run:

```bash
npm run format
npm run typecheck
npm test
npm run build
npm run test:e2e
```

Install Chromium once with `npx playwright install chromium` if needed. Update meaningful domain or workflow tests when behaviour changes. Include screenshots for visual changes and explain any changes to financial assumptions, persisted-state versions or accessibility.

Avoid introducing real financial data, credentials, bank connections or claims of regulated functionality into the demo. Keep the README and architecture notes consistent with what the app actually does.
