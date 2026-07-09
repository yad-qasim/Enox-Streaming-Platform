# Enox — Streaming Platform

A production-ready streaming web application built with Next.js 16, React 19, and Tailwind CSS v4.

## Features

- Cinematic dark UI with glassmorphism, gradients, and smooth animations
- TMDB-powered metadata for movies and TV shows
- Instant debounced search (movies, TV shows, actors)
- Netflix-style content carousels
- Movie & TV detail pages with cast, trailers, reviews, recommendations
- Video player with server selector, subtitle selector, theater mode, fullscreen
- Keyboard shortcuts (Space, arrows, F, M, ESC)
- Continue watching, favorites, watch later, watch history
- Auth.js v5 (Google, GitHub, Email, Guest mode)
- Admin panel (announcements, feature flags, player config, app settings)
- SEO optimized (metadata, OG tags, JSON-LD, sitemap, robots.txt)
- Pluggable player provider system (configurable via env vars)
- PostgreSQL with Prisma 6
- Docker + Coolify deployment ready

## Tech Stack

- Next.js 16 (App Router, RSC, Streaming)
- React 19
- TypeScript 5.9+
- Tailwind CSS v4
- Auth.js v5
- Prisma 6 + PostgreSQL 17
- TanStack Query 5
- Zod 4
- Motion (Framer Motion successor)
- pnpm

## Getting Started

1. Copy `.env.example` to `.env` and fill in your values
2. Set up PostgreSQL and update `DATABASE_URL`
3. Get a TMDB API key from [themoviedb.org](https://www.themoviedb.org/settings/api)
4. Run database migrations:
   ```bash
   npx prisma db push
   ```
5. Install dependencies and start dev server:
   ```bash
   pnpm install
   pnpm dev
   ```

## Environment Variables

See `.env.example` for all required and optional variables.

## Deployment

### Docker

```bash
docker-compose up -d
```

### Coolify

Use `docker-compose.yml` with Coolify. Set all environment variables in the Coolify dashboard.

## Project Structure

```
src/
├── app/              # Next.js App Router pages
│   ├── api/          # API routes
│   ├── movie/[id]/   # Movie detail page
│   ├── tv/[id]/      # TV detail page
│   ├── watch/        # Player pages
│   ├── admin/        # Admin panel
│   ├── login/        # Auth page
│   └── ...
├── components/       # React components
│   ├── ui/           # shadcn/ui components
│   └── ...
├── lib/              # Shared utilities
│   ├── auth.ts       # Auth.js config
│   ├── db.ts         # Prisma client
│   ├── env.ts        # Env validation
│   ├── tmdb.ts       # TMDB API client
│   └── utils.ts      # Helpers
├── server/
│   └── player/
│       └── provider.ts  # Player provider abstraction
└── proxy.ts          # Auth middleware
```

## License

Private project.
