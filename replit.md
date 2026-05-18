# PuzzleApply

A full-stack Tunisian study abroad platform where every step of a student's journey assembles a puzzle. The application's visual metaphor: completing your study abroad puzzle, piece by piece.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/puzzle-apply run dev` — run the frontend
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite + Tailwind v4 + Framer Motion + wouter + Clerk auth
- API: Express 5 + Clerk middleware + pino logging
- DB: PostgreSQL + Drizzle ORM
- Auth: Clerk (managed, proxied through `/clerk` path)
- Storage: Replit Object Storage
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/api-server/src/routes/` — all API route handlers
- `artifacts/api-server/src/lib/` — objectStorage, objectAcl, storage utilities
- `artifacts/api-server/src/middlewares/` — Clerk proxy middleware
- `artifacts/puzzle-apply/src/pages/` — all frontend pages
- `artifacts/puzzle-apply/src/components/` — layout, puzzle-animation, shadcn UI
- `lib/db/src/schema/` — all Drizzle table definitions (source of truth)
- `lib/api-spec/openapi.yaml` — OpenAPI contract (source of truth for API)
- `lib/api-zod/src/generated/` — Zod schemas generated from OpenAPI
- `lib/api-client-react/src/generated/` — React Query hooks generated from OpenAPI

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → typed React Query hooks + Zod validation
- Clerk auth proxied through Express at `/clerk` so frontend never talks to Clerk directly
- Puzzle progress mechanic: 10 "pieces" computed server-side from user activity (docs, checklist steps, deadlines, etc.)
- Framer Motion variants use both `"show"` and `"visible"` keys for compatibility between PuzzleContainer helper and inline `animate="visible"` usage
- Express 5 wildcard routes: use `/path/:param(.*)` syntax NOT `/*` (path-to-regexp v8 breaking change)

## Product

PuzzleApply is a personal command center for Tunisian students navigating study abroad applications. Features:
- **Dashboard** — Master Puzzle progress tracker (10 pieces), dashboard summary, upcoming deadlines
- **Documents Hub** — Track and manage all application documents (CV, letter, transcripts, passport)
- **Agencies Directory** — Browse and review Tunisian study abroad agencies
- **Translators Directory** — Find certified translators with ratings and contact info
- **Country Checklists** — Step-by-step checklists for France, Canada, Turkey, Germany, UAE
- **Deadline Tracker** — Track embassy/university/test deadlines with date-coded alerts
- **Document Templates** — Downloadable CV, letter, and financial document templates
- **Forum Q&A** — Community discussion board with country-specific categories

## User preferences

- UI language: French (Tunisian audience), Arabic content where relevant
- Color palette: Deep navy (primary) + energetic orange (secondary) on cream paper background
- Animation: Framer Motion spring animations (stiffness: 300, damping: 25), stagger 0.05s
- No emojis in UI text (only in logo/branding)

## Gotchas

- After schema changes: run `pnpm --filter @workspace/db run push` then `pnpm run typecheck:libs`
- After OpenAPI changes: run `pnpm --filter @workspace/api-spec run codegen`
- API server uses esbuild (not tsc) for bundling — typecheck separately before deploying
- Clerk `SignedIn`/`SignedOut` are NOT exported from `@clerk/react` v6 — use `Show` with `when="signed-in"` / `when="signed-out"` instead
- `@clerk/shared/keys` is not available in the frontend bundle — use `import.meta.env.VITE_CLERK_PUBLISHABLE_KEY` directly

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- See the `clerk-auth` skill for Clerk integration patterns
