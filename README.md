<div align="center">
  <img src="public/repo-banner.svg" alt="Enox — cinematic streaming platform" width="100%" />

  <br /><br />

  <a href="https://github.com/yad-qasim/enoxx/actions"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/yad-qasim/enoxx/ci.yml?branch=main&style=for-the-badge" /></a>
  <a href="https://github.com/yad-qasim/enoxx/blob/main/LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-e50914?style=for-the-badge" /></a>
  <a href="https://nextjs.org"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black?style=for-the-badge&logo=next.js" /></a>
  <a href="https://react.dev"><img alt="React 19" src="https://img.shields.io/badge/React-19-149eca?style=for-the-badge&logo=react&logoColor=white" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?style=for-the-badge&logo=typescript&logoColor=white" /></a>

  <h1>Enox</h1>
  <p><strong>A cinematic, secure-by-default streaming platform for movies and TV discovery.</strong></p>
  <p>
    <a href="#quick-start">Quick start</a> ·
    <a href="#features">Features</a> ·
    <a href="#configuration">Configuration</a> ·
    <a href="#deployment">Deployment</a> ·
    <a href="CONTRIBUTING.md">Contributing</a>
  </p>
</div>

---

## Why Enox?

Enox combines a polished Netflix-style interface with a modern Next.js architecture: server components, validated APIs, authentication, personalized watch state, SEO metadata, and a production-ready Docker deployment. It is designed to be forked, self-hosted, audited, and extended.

## Features

### Cinematic experience

- Dramatic hero slider with featured movies and series
- Netflix-style carousels, infinite discovery grids, and franchise universes
- Rich detail pages with cast, trailers, reviews, recommendations, and similar titles
- Responsive glassmorphism interface, dark-first design, and fluid motion

### Watching and personalization

- Multi-server video player with theater-style controls
- Continue watching, watch history, favorites, and watch-later lists
- Episode navigation, next-episode detection, airtime schedule, and season explorer
- Guest mode plus email/password, Google, and GitHub authentication

### Platform engineering

- Next.js App Router, React Server Components, TypeScript strict mode
- MongoDB with Mongoose models and Auth.js account persistence
- Zod-validated API inputs and bounded query parameters
- Rate limiting on sensitive and high-traffic endpoints
- Security headers, sandboxed third-party embeds, and production environment validation
- SEO metadata, Open Graph, JSON-LD, sitemap, robots, and PWA manifest
- Optional analytics and monetization integrations that are disabled by default

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16, React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS 4, Radix UI, Motion |
| Auth | Auth.js v5, bcryptjs |
| Database | MongoDB, Mongoose |
| Data | TMDB, TVMaze, TanStack Query |
| Validation | Zod |
| Package manager | pnpm |
| Deployment | Docker, standalone Next.js output |

## Quick start

### Prerequisites

- Node.js 22+
- pnpm 11+
- MongoDB 7+ locally or a hosted MongoDB connection string
- A TMDB API key or read access token

### Run locally

```bash
git clone https://github.com/yad-qasim/enoxx.git
cd enoxx
cp .env.example .env
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Before signing in, edit `.env` and configure at least:

```bash
DATABASE_URL="mongodb://localhost:27017/enox"
NEXTAUTH_SECRET="replace-with-a-long-random-secret"
NEXTAUTH_URL="http://localhost:3000"
TMDB_API_READ_ACCESS_TOKEN="your-tmdb-read-access-token"
```

Generate a strong auth secret:

```bash
openssl rand -base64 32
```

## Configuration

All configuration is environment-driven. See [`.env.example`](.env.example) for the complete reference.

| Variable | Required | Purpose |
| --- | ---: | --- |
| `DATABASE_URL` | Production | MongoDB connection string |
| `NEXTAUTH_SECRET` | Production | Signs Auth.js tokens; use 32+ random characters |
| `NEXTAUTH_URL` | Production | Canonical HTTPS application URL |
| `APP_URL` | Production | Public application URL used for SEO |
| `TMDB_API_READ_ACCESS_TOKEN` | One TMDB credential | Preferred TMDB credential |
| `TMDB_API_KEY` | One TMDB credential | Legacy TMDB API key fallback |
| `ADMIN_EMAILS` | No | Comma-separated administrator emails |
| `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` | No | Google OAuth |
| `AUTH_GITHUB_ID` / `AUTH_GITHUB_SECRET` | No | GitHub OAuth |
| `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ZONE_ID` | No | Admin traffic analytics |
| `ADSENSE_PUBLISHER_ID` | No | Dynamic `ads.txt` and AdSense integration |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | No | Optional Google Analytics |
| `NEXT_PUBLIC_ADSTERRA_*` | No | Optional ad placements, disabled by default |

Development falls back to local convenience values. Production refuses unsafe critical defaults such as a missing auth secret, missing database URL, missing TMDB credential, or non-HTTPS canonical URLs.

## Verification

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm audit --prod
```

The dependency lockfile is currently audited with no known production advisories.

## Deployment

### Docker

```bash
cp .env.example .env
# edit .env with production values
docker compose up -d --build
```

The image runs the standalone Next.js server as a non-root user. Public `NEXT_PUBLIC_*` values are passed as Docker build arguments because they are compiled into the client bundle.

### Coolify

1. Create a new Docker Compose application.
2. Use this repository and the included `docker-compose.yml`.
3. Set the required environment variables in Coolify.
4. Redeploy after changing any `NEXT_PUBLIC_*` variable so the client bundle is rebuilt.

## Project structure

```text
src/
├── app/                  # Routes, metadata, API handlers, SEO primitives
│   ├── api/              # Validated server API endpoints
│   ├── movie/[id]/       # Movie detail pages
│   ├── tv/[id]/          # TV detail pages
│   ├── watch/            # Player routes
│   └── universes/        # Franchise collections
├── components/           # Product and UI components
├── lib/                  # Auth, database, validation, cache, API clients
├── server/player/        # Player source abstraction
└── types/                # Shared type augmentation
```

## Security

Enox is built with a defensive baseline:

- production environment validation
- strict input validation and bounded numeric parameters
- session cookies marked `HttpOnly`, `SameSite=Lax`, and `Secure` in production
- admin-only analytics and administrative API routes
- rate limits for registration, search, user writes, and public metadata endpoints
- sandboxed third-party player frames with origin-checked `postMessage`
- security headers including CSP, HSTS, frame ancestors, referrer policy, and permissions policy
- no hardcoded analytics IDs, ad network keys, credentials, or private publisher configuration

Report vulnerabilities privately through GitHub Security Advisories as described in [`SECURITY.md`](SECURITY.md).

## Legal note

Enox is a media-discovery and watch-state platform. Player providers are configurable third-party embeds. You are responsible for ensuring that any provider you configure and any content you access or distribute complies with the law and the provider's terms in your jurisdiction.

## Contributing

Contributions, bug reports, feature ideas, design improvements, and documentation fixes are welcome. Read [`CONTRIBUTING.md`](CONTRIBUTING.md) before opening a pull request.

## License

[MIT](LICENSE) © Enox contributors
