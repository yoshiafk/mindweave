# Security Policy

## Reporting a Vulnerability

If you discover a security issue in MindWeave, please report it privately instead of opening a public issue:

- Use **GitHub Private Vulnerability Reporting** under the **Security** tab of `yoshiafk/mindweave` (Security Advisories).
- Include reproduction steps, affected routes or files, and any relevant proof of concept without real user data.

We aim to acknowledge reports promptly and resolve confirmed issues quickly.

## Supported Versions

| Branch | Supported |
| --- | --- |
| `master` | Yes (production) |
| `development` | Active preview / pre-release |

## Security Practices

- Global security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy`, and `Permissions-Policy`) configured in `next.config.ts`.
- Authentication tokens and password reset tokens are hashed at rest, and sensitive endpoints are rate-limited.
- Webhook payloads (Polar billing) are cryptographically verified before processing.
- Secrets are stored exclusively in deployment environment variables and never committed to source control.
- Automated dependency updates and secret scanning are enabled on GitHub, with CI verification (`tsc`, ESLint, Vitest coverage, and production build) on every push and pull request.
