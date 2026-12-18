# Security Policy

Thanks for helping keep **ZeroDay Dossier** and its users safe.

## Supported versions

This project ships from `main` as a continuously deployed single-page app. Only the
latest `main` / live deployment is supported for security fixes.

| Version | Supported |
| :-- | :-- |
| `main` (latest) | ✅ |
| older commits / forks | ❌ |

## Reporting a vulnerability

**Please do not open a public issue for security problems**, and do not disclose
details publicly until a fix has shipped.

Report privately using one of the following:

1. **GitHub private vulnerability reporting (preferred).**
   Go to the repository's **Security** tab → **Report a vulnerability**
   (GitHub → *Security advisories*). This opens a private channel with the
   maintainers — no details are public.
2. **Direct maintainer contact.** If private reporting is unavailable, contact the
   maintainer through their [GitHub profile](https://github.com/Sandeep332005) and ask
   for a private channel **before** sharing any details.

Please include, where possible:

- a description of the issue and its impact,
- step-by-step reproduction (PoC) and affected URL/route/component,
- the browser/OS and whether it was the live demo or a local build.

## What to expect

- **Acknowledgement:** within **5 business days**.
- **Assessment & triage:** we'll confirm the issue and agree on severity.
- **Fix & disclosure:** we aim to remediate promptly and will credit reporters who
  wish to be named once a fix is live. Coordinated disclosure is appreciated.

## Scope

ZeroDay Dossier is a **static, client-side** application with no backend and no secrets
in the bundle; all progress state lives in the browser's `localStorage`. Especially
useful reports include:

- XSS / markup-injection in any rendered field (events, challenges, drafts),
- supply-chain or dependency risks in the build,
- content that could leak another user's data via shared links or storage,
- CI / deployment misconfigurations.

**Out of scope:** findings that require a modified build, physical access, social
engineering, or automated scanner output without a demonstrated impact.

## Safe harbor

We will not pursue or support legal action against researchers who act in good faith,
avoid privacy violations and service disruption, and follow this policy. Thank you for
reporting responsibly. 🛡️
