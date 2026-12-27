# Contributing to Enox

Thanks for helping make Enox better.

## Development setup

```bash
cp .env.example .env
pnpm install
pnpm dev
```

Use Node.js 22+ and pnpm 11+.

## Before opening a pull request

Run:

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm build
pnpm audit --prod
```

Keep changes focused, follow the existing TypeScript and component style, validate all user-controlled input, and never commit secrets or environment files.

## Good first contributions

- Accessibility improvements
- Responsive design polish
- Tests for API validation and rate limiting
- Documentation and examples
- Performance improvements for image-heavy pages
