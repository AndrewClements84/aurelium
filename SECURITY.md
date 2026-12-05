# Security policy

The latest release is the supported demo version. Aurelium uses sample data and browser-local state; it is not a place to store real financial records or credentials.

Please report security vulnerabilities through the repository's **Security → Report a vulnerability** private reporting flow. Include the affected version, reproducible steps and impact using sample data. Do not publish credentials or sensitive financial information in a public issue.

The static demo has no server-side authentication, authorisation, bank integration or payment processing. Review decisions are browser-local and the demo audit trail is not tamper-resistant. These boundaries are intentional and documented in the architecture notes.
