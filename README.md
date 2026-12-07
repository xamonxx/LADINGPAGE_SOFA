# Sova Landing

Premium sofa configurator and landing site — 3D visualization, real-time fabric/dimension selection, consultation booking.

## Stack

- **Next.js 16.5** — React 19, App Router, Server Actions
- **Three.js + R3F** — WebGL sofa rendering with optimized glTF models
- **GSAP + Lenis** — smooth scroll, scene choreography
- **Tailwind 4** — utility-first CSS
- **TypeScript** — full type coverage
- **Zod + React Hook Form** — validated lead capture

## Dev

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Dev server with Fast Refresh |
| `npm run build` | Production build |
| `npm run start` | Production server |
| `npm run typecheck` | TypeScript validation |
| `npm run lint` | ESLint check |
| `npm test:unit` | Vitest unit tests |
| `npm test:e2e` | Playwright E2E |
| `npm run models` | Optimize glTF meshes with meshoptimizer + Draco |
| `npm run cutouts` | Generate PNG cutouts from renders |

## Structure

```
src/
├── app/              # Next.js routes + Server Actions
├── features/         # Domain slices (hero, configurator, gallery)
├── shared/           # Cross-cutting (3D engine, analytics, forms)
└── content/          # Copy, metadata, constants
```

## 3D Assets

Models in `public/models/` processed via `@gltf-transform`:
- Draco compression
- meshopt quantization
- texture optimization
- KTX2 basisu encoding

Source assets live in `assets-src/` — never commit unoptimized models.

## Forms

Server Actions at `src/app/actions/` handle lead delivery + consultation booking. Zod schema shared client/server. No API routes.

## Motion

GSAP timelines driven by Lenis scroll. Scene triggers in feature components. `gsap.context()` cleanup on unmount. Respect `prefers-reduced-motion`.

## Deploy

Vercel auto-deploys `master`. Build cache includes model optimization results.

---

Built 2026 — no GenAI slop, no placeholder copy, production-grade from day one.
