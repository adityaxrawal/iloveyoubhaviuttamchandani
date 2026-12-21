# iloveyoubhaviuttamchandani

A small React site of love letters and keepsakes for Bhavi, built with React 19, TypeScript and Vite, and deployed on Vercel.

## Pages

| Route | What it is | Code |
| --- | --- | --- |
| `/` (any unknown path) | The love letter postcard | `src/bu` |
| `/anniversary` | First-anniversary scrapbook, built section by section | `src/anniversary` |
| `/texting` | "एक धागा" (one thread): our year of messages, told along one red thread | `src/chats/dhaaga` |
| `/love` | 3D heart | `src/page/3d-heart.tsx`, `src/components/3d-heart` |
| `/rose` | Pixel rose | `src/components/pixel-rose` |
| `/heart-test` | Showcase of the hand-drawn illustration components | `src/page/heart-test.tsx`, `src/components` |

Each page is lazy-loaded from `src/App.tsx`, so visitors only download the page they open.

## Getting started

```bash
pnpm install
pnpm dev
```

## Scripts

| Command | What it does |
| --- | --- |
| `pnpm dev` | Start the Vite dev server |
| `pnpm build` | Type-check and build for production into `dist` |
| `pnpm preview` | Serve the production build locally |
| `pnpm lint` | Run ESLint |
| `pnpm typecheck` | Run the TypeScript compiler without building |
| `pnpm test` | Run the Vitest suite |

## Anniversary layout editor

In development, open `/anniversary?edit` to get a drag-to-place editor around the real page. Saving writes positions and new elements straight into the section's `.tsx` and `.module.css` files through the dev-server endpoint in `vite-plugins/layout-save.ts`. The editor lives in `src/anniversary/dev` and is never included in production builds.

## The texting page

The raw chat export is never committed. Metrics are precomputed offline into `src/chats/data/metrics.json`; `src/chats/lib/analysis.ts` holds the analysis code and its tests.

`src/chats/dhaaga` turns those metrics into the page: `data.ts` shapes them, `GlobalThread.tsx` sews one red thread down the whole page as you scroll, and each scene lives in `scenes/` (string-art clock, embroidery hoop, tug of war, clothesline of words, kiss ribbons, and the string-art heart at the end). Motion comes from `motion`, smooth scrolling from `lenis`. To change the song, replace the file in `src/chats/dhaaga/audio/`.

## Branches

- `prod-fe`: production. Protected: changes land through pull requests only.
- `dev-fe-v1`, `dev-fe-v2`, …: development branches, merged into `prod-fe` by pull request.
