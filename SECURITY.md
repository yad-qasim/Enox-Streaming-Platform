# Security Policy

## Reporting a vulnerability

Please do not open a public issue for a security vulnerability.

Use GitHub's private vulnerability reporting for this repository:

https://github.com/yad-qasim/enoxx/security/advisories/new

Include a clear description, affected versions, reproduction steps, impact, and any suggested mitigation. Do not include secrets, personal data, or credentials in the report.

## Supported versions

Security fixes are applied to the `main` branch. Users should deploy the latest commit or release.

## Operational security requirements

- Use a unique `NEXTAUTH_SECRET` of at least 32 random characters.
- Use HTTPS for `NEXTAUTH_URL` and `APP_URL` in production.
- Prefer `TMDB_API_READ_ACCESS_TOKEN` over embedding a legacy API key in request URLs.
- Keep MongoDB authentication enabled and least-privileged.
- Keep dependencies and base images updated.
- Never commit `.env` files or production credentials.
