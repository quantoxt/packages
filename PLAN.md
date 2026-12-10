# Plan

How fixes and features ship here.

## Rule

1. User reports a fix or asks for a feature: it goes to **Inbox** first. No building yet.
2. Before any build, present the **Proposed** list (shaped scope per item) and ask what to add or cut.
3. Only **Approved** items get built, then move to **Shipped** with the version that carried them.

## Inbox

- 0.3.3 scaffold follow-up: prepare warnings + no-exit. Shipped as 0.3.4.
- NEXT BATCH, no. 1: fresh scaffold forces login. `localhost:3000/login` 500s ("URL and Key are required to create a Supabase client") on empty keys. Suspected cause: generated `nuxt.config.ts` omits `supabase: { redirect: false }`, so the module's default global auth redirect stays on, against our own map rule (supabase-auth). Reported 2026-12-10, not yet shaped, not yet approved. Do not fold into 0.3.4.
- NEXT BATCH, no. 2: SEO is module-only. Studied inc-solo, quillverse, arina-reads. All three run `@nuxtjs/seo` + explicit `@nuxtjs/sitemap` + `@nuxtjs/robots`, a `site:` block, `sitemap: { exclude }` for private routes, one generic OG card (`OgImage/` template + `defineOgImage` per page), `useSeoMeta` per page, and inc-solo serves `llms.txt` from `server/routes/`. None of them sets explicit `robots:` config (module defaults serve robots.txt + sitemap link). Proposed 0.3.5 scope: A. profile-aware `sitemap.exclude` in generated nuxt.config; B. generic `OgImage/Default.takumi.vue` (takumi like arina, Workers-safe) + `defineOgImage`/`useSeoMeta` in the three template pages; C. `llms.txt` stub route (our own seo rule already requires it); D. AGENTS.md TODOs for real domain, per-page OG copy, dynamic sitemap sources. Shaped, awaiting approval.

## Proposed

(nothing awaiting approval)

## Approved

(nothing queued — 0.3.4 approved scope built and proven, pushing now)

## Shipped

- create-quantoxt 0.3.4: prepare runs quiet (ui dir, tailwind entry, db-types placeholder pre-created; `.env*` after prepare); env keys renamed to `SUPABASE_KEY`; picker cleanup pauses stdin so the shell returns. Lesson: no `.gitkeep` under `app/components`, Nuxt scans it as a component (ENOTDIR).
- create-quantoxt 0.3.3: arrow-key profile picker, quiet cancel (no TLA warning, no npm error dump).
- create-quantoxt 0.3.2: `--prefer-online` on view + install so `latest` resolves for real.
- create-quantoxt 0.3.1: presets pinned to `^0.1.1`, graceful fallback when a stale copy has no profiles.
- create-quantoxt 0.3.0: full-defaults scaffold (profile installs, modules, env files, wrangler, gates green).
- quantoxt-agent-presets 0.1.1: profiles as single source of truth in `map.json`.
- quantoxt-footer 0.1.0: agency credit component.
