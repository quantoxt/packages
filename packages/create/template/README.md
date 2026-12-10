# Project

Scaffolded with `create-quantoxt`. Nuxt 4, `app/` srcDir.

## Commands

- `npm run dev` — local dev
- `npm run build` / `npm run preview` — production build
- `npm run generate` — static output

## Wiring

- `map.json` — Nuxt project preset, scoped rules for this profile.
- `_internal/` — private notes. Secrets stay out of git.
- `.agent/commands` — `map-project.md` (scope the work), `verify.md` (gates before done).
- `nuxt.config.ts` — modules for this profile are already registered. Run `map-project` with the agent to finish per-module setup (shadcn init, supabase init, module options).
