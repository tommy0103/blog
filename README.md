# Yuu

> Wir müssen wissen. Wir werden wissen.

Minimal bilingual essay & notes blog built with Next.js 15, MDX, Tailwind CSS v4, and generative Canvas/SVG figures.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/tommy0103/blog)

## Development

```bash
pnpm install
pnpm dev
```

## Production Build

```bash
pnpm build
pnpm start
```

## Deployment (Vercel)

Import `tommy0103/blog` directly in Vercel with default Next.js settings (no extra configuration required).

- `site.url` automatically resolves from `NEXT_PUBLIC_SITE_URL`, falling back to `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL` so OpenGraph cover cards and `/rss.xml` work out of the box.
- Optionally set `NEXT_PUBLIC_SITE_URL` if you bind a custom domain.
