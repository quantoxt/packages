# Project

Scaffolded with `create-quantoxt`. Nuxt 4, `app/` srcDir.

## Commands

- `npm run dev` — local dev
- `npm run build` / `npm run preview` — production build
- `npm run generate` — static output
- `npm run lint` (zero warnings), `npm run typecheck`, `npm run build` — gates, in that order

## Wiring

- `map.json` — Nuxt project preset, scoped rules for this profile.
- `AGENTS.md` — agent entry point. Read it before changing code.
- `_internal/` — private notes. Secrets stay out of git (`.env`, `.env.real`, `_internal/accts.md` are ignored; `.env.example` is the committed shape).
- `.agent/commands` — `map-project.md` (scope the work), `verify.md` (gates before done). `.agent/skills.json` lists referenced skills, install gaps with `npx skills add <id>`.
- `nuxt.config.ts` — modules for this profile are registered. Run `map-project` to finish per-module setup (shadcn init, `supabase init`, module options).
- Footer credit ships in the default layout via `quantoxt-footer`.

## Deploy (Cloudflare Workers Builds)

1. Push to GitHub, connect the repo in Cloudflare dashboard (Workers Builds).
2. Build command: `NITRO_PRESET=cloudflare-module npm run build`.
3. Build vars: `SUPABASE_URL`, keys, `NUXT_PUBLIC_SITE_URL` (live domain), plus secrets per `wrangler.toml`.
4. Runtime secrets: `wrangler secret put` (redeploys immediately).
