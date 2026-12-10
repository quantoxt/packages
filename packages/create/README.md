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
- Latest Nuxt 4 + Vue, `app/` srcDir
- Dependencies installed from `map.json` for that profile (skipped rules install nothing)
- `nuxt.config.ts` with the profile's modules registered, plus the Tailwind entry when styling applies
- `map.json` at root, copied from the installed presets version so they always match
- `_internal/` with secrets pre-ignored
- `.agent/commands` with `map-project.md` + `verify.md` only. Setup phase needs map and verify. `agent-rush` and `reviewer` stay in `quantoxt-agent-presets` for later.
- Conventional folders: `app/{components,pages,layouts,composables,middleware,assets/css}`, plus `server/api` and `supabase/migrations` when the profile keeps Supabase

Finish with the agent (`map-project`): shadcn init, `supabase init`, module options.

Beta: template and flags may change. Pin a version once you rely on it:
`npm create quantoxt@0.2.0 my-app`.
