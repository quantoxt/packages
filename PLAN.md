# Plan

How fixes and features ship here.

## Rule

1. User reports a fix or asks for a feature: it goes to **Inbox** first. No building yet.
2. Before any build, present the **Proposed** list (shaped scope per item) and ask what to add or cut.
3. Only **Approved** items get built, then move to **Shipped** with the version that carried them.

## Inbox

- NEXT BATCH, no. 3: UI contrast. Resolved as monochrome per user call: no brand purple, no ANSI colour anywhere (depth hard 0), layout carries structure. Verified `--help` clean on both palettes paths. Proving full scaffold before pushing 0.4.3.
  (nothing else pending)

- NEXT BATCH, no. 7: `--preview` flag idea (user-suggested): render masthead, picker, plan and ready cards with fake data and exit, so UI iterates in seconds without a real scaffold. Mentioned, not yet shaped, NOT approved, NOT built.

- NEXT BATCH, no. 8: bold emphasis in mono UI (user: npm's own bold prefix is the model). Bold re-enabled as the only emphasis, gated to interactive TTYs (off in pipes/CI/dumb/NO_COLOR). Call sites already wrap labels in bold; no call-site changes. Direct order, building with verification before handoff.

## Proposed

(nothing awaiting approval)

## Approved

(nothing queued)

## Proposed

(nothing awaiting approval)

## Approved

(nothing queued)

## Shipped

- create-quantoxt 0.4.3: monochrome terminal UI. No brand purple, no ANSI colour (depth hard 0); layout carries structure. Verified `--help` byte-clean on dark and light paths; full-stack scaffold gates green (lint 0, typecheck 0, build green).
- create-quantoxt 0.4.2: browser-pass fixes. Site block gains a `name` placeholder so titles render real text instead of literal `%siteName`; dead `llms.txt` stub deleted (the SEO module auto-generates it, stub never served). Proven: dev `<title>`, `/llms.txt` 200, lint 0, build 0.
- create-quantoxt 0.4.1: no more fresh-scaffold 500. The module builds its client on every request, so empty keys 500 every SSR page; the scaffold now ships a clearly-fake placeholder anon key, pages render, DB stays untouched until map-project swaps the real key in. Proven: dev `/` 200 (was 500), `/login` 404 (was forced funnel). Lesson: the AGENTS.md stamp is code (template literal), stamp edits get `node --check` first.
- create-quantoxt 0.4.0: terminal UI pass. New dependency-free `ui.mjs` (brand palette from the OG card, glyph rail, spinner, plan/ready/failure blocks) with `NO_COLOR`, non-TTY, `CI` and non-UTF-8 fallbacks. Checks moved above the profile question. npm runs `--no-audit --no-fund` with its output captured instead of inherited, captioned by a live count of packages linked; the duplicate `nuxt prepare` is gone (postinstall already ran it). Version lookups run in parallel with short fetch retries. Plan card before the install, ready card with the TODO(launch) count read from the files written, and failure blocks that keep the files, show the useful npm lines and write `.quantoxt-create.log`. Review fixes: env files stay after install (keeps 0.3.4 quiet-prepare), `.quantoxt-create.log` gitignored, picker yields to plain mode, last em dashes out.
- create-quantoxt 0.3.5: no forced login (`supabase.redirect: false` on auth-bearing profiles); SEO wiring (profile-aware `sitemap.exclude`, generic `OgImage/Default.satori.vue` + `defineOgImage`/`useSeoMeta` in template pages, launch TODOs in stamp; stub removed in 0.4.2 after the browser pass proved the module auto-generates it).
- create-quantoxt 0.3.4: prepare runs quiet (ui dir, tailwind entry, db-types placeholder pre-created; `.env*` after prepare); env keys renamed to `SUPABASE_KEY`; picker cleanup pauses stdin so the shell returns. Lesson: no `.gitkeep` under `app/components`, Nuxt scans it as a component (ENOTDIR).
- create-quantoxt 0.3.3: arrow-key profile picker, quiet cancel (no TLA warning, no npm error dump).
- create-quantoxt 0.3.2: `--prefer-online` on view + install so `latest` resolves for real.
- create-quantoxt 0.3.1: presets pinned to `^0.1.1`, graceful fallback when a stale copy has no profiles.
- create-quantoxt 0.3.0: full-defaults scaffold (profile installs, modules, env files, wrangler, gates green).
- quantoxt-agent-presets 0.1.1: profiles as single source of truth in `map.json`.
- quantoxt-footer 0.1.0: agency credit component.
