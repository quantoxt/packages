# create-quantoxt (beta)

Scaffold a Quantoxt Nuxt project in one command:

```bash
npm create quantoxt@latest my-app          # new folder
npm create quantoxt@latest                # current folder, must be empty
npm create quantoxt@latest my-app --profile=landing
```

Profiles: `full-stack` (default), `frontend-only`, `landing`, `backend-worker`.
Without `--profile` it asks once, with an arrow-key list.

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

## Terminal output

The run is a sequence of named steps, not a wall of npm log:

1. Checks first. Node version and an empty target are confirmed before you are asked anything.
2. Versions resolve in parallel behind one spinner.
3. A plan card shows the target, Nuxt version, rule counts, modules and extras, before the long install.
4. Install runs quiet: `--no-audit --no-fund`, output captured not dumped, with elapsed time and a live count of packages linked.
5. A ready card gives the elapsed time, the stack, the next commands, and the launch debt still owed.

Failures name the cause, keep the files already written, show the relevant npm
lines, and hand back the command to finish by hand. `npm install` failures also
write `.quantoxt-create.log` into the project folder.

`nuxt prepare` runs once. `package.json` `postinstall` already does it; the
explicit pass only runs if `.nuxt/tsconfig.json` is missing afterwards.

### Environment

| Variable | Effect |
| --- | --- |
| `NO_COLOR=1` | No ANSI colour. `FORCE_COLOR=0` does the same. |
| `FORCE_COLOR=3` | Truecolor, even when piped. |
| `QUANTOXT_ASCII=1` | ASCII glyphs instead of box drawing and braille. |
| `CI=1` | Plain mode: no spinners, no redraw, child output streamed. |
| `QUANTOXT_PLAIN=1` | Plain mode without pretending to be CI. |

Plain mode also turns on by itself when stdout is not a TTY, and the glyph set
falls back to ASCII when the locale is not UTF-8.

Flags: `--profile=<name>`, `--help`, `--version`.

Beta: template and flags may change. Pin a version once you rely on it:
`npm create quantoxt@0.4.2 my-app`.
