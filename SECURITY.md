# Security policy

## Supported versions

The site is deployed from `main`; there are no versioned releases to patch. Fixes land on `main` and
are deployed from there.

## Reporting a vulnerability

Please report privately through GitHub Security Advisories:

<https://github.com/kinora-ui/kinora/security/advisories/new>

Do not open a public issue for a vulnerability, and do not include a working exploit in a public
discussion before a fix is available.

Include what you can: the affected route or component, the steps to reproduce, the impact you expect,
and the browser or client you used. A proof of concept is welcome, but keep it minimal.

## What to expect

- Acknowledgement within 3 working days.
- An initial assessment (severity, affected routes, planned fix) within 10 working days.
- A fix or a documented mitigation before any public disclosure. We aim to ship within 90 days of the
  report; if a fix takes longer we will agree a disclosure date with you.
- Credit in the advisory and the changelog unless you ask to stay anonymous.

## Scope

In scope:

- `kinora.dev` and its routes (including the prerendered pages and the Worker that serves them).
- The published registry (`/r/*.json`) and the component source shipped from it.
- Anything that lets one visitor read another visitor's data, execute script in the site origin, or
  take over the deployment.

Out of scope:

- Reports that require a compromised browser, extension or network.
- Missing security headers on endpoints that do not render HTML, unless they enable a concrete attack.
- Rate limiting and denial-of-service reports that rely on high-volume traffic.
- Vulnerabilities in third-party demos that only run locally in the visitor's browser and never touch
  server-side data (still tell us — we will fix or document them, but they are lower severity).

## Safe harbour

We will not pursue legal action for research that stays within this scope, avoids privacy violations
and service disruption, and gives us reasonable time to fix the issue before disclosure.

## Hardening notes

The deployed site sends a strict `Content-Security-Policy` (no `unsafe-inline` for scripts; the two
static inline blocks are pinned by SHA-256) and a restrictive `Permissions-Policy` from
`worker/securityHeaders.js`. Dependency advisories are gated in CI against a time-boxed baseline
(`security/audit-baseline.json`), and the disclosure contact is published at
<https://kinora.dev/.well-known/security.txt>.
