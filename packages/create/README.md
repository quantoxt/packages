# create-quantoxt (beta)

Scaffold a Quantoxt Nuxt project in one command:

```bash
npm create quantoxt@latest my-app          # new folder
npm create quantoxt@latest                # current folder, must be empty
npm create quantoxt@latest my-app --profile=landing
```

Profiles: `full-stack` (default), `frontend-only`, `landing`, `backend-worker`.
Without `--profile` it asks once.

What you get:
- Latest Nuxt 4 + Vue, `app/` srcDir, compat date stamped
- Dependencies installed from `map.json` for that profile (skipped rules install nothing). Exception: `@nuxtjs/seo` stays on `6.0.x` because `6.1` broke the top-level `site` key types.
- `nuxt.config.ts` with the profile's modules registered, `site.url` placeholder, Tailwind entry when styling applies
- `map.json` at root, copied from the installed presets version so they always match
- `AGENTS.md` stamp: profile, installed list, skips, gates, launch TODOs
- `_internal/` with secrets pre-ignored, plus `.env` + `.env.real` (ignored) and `.env.example` (committed)
- `.agent/commands` with `map-project.md` + `verify.md` only, plus `.agent/skills.json` manifest
- Footer credit in the default layout via `quantoxt-footer`
- `server/api/health.get.ts`, `/privacy` + `/terms` stubs with lawyer-review markers
- `wrangler.toml` for Cloudflare Workers Builds deploys
- `typecheck` (nuxt), `lint`/`lint:fix` (oxlint) scripts with devDeps
- Folders: `app/{components,pages,layouts,composables,middleware,plugins,utils,assets/css}`, plus `server/{api,utils}` and `supabase/migrations` when the profile keeps Supabase

Finish with the agent (`map-project`): shadcn init, `supabase init`, module options, real domain.

Beta: template and flags may change. Pin a version once you rely on it:
`npm create quantoxt@0.3.3 my-app`.

Without `--profile` it shows an arrow-key list (up/down, Enter to confirm, Esc cancels).
