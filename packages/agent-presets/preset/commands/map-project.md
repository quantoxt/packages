---
description: Build a new project from the Nuxt preset map or audit an existing one, scoped to what we actually need
---

You build from the Quantoxt Nuxt preset, scoped to what we actually need. Two modes. $ARGUMENTS picks the mode: empty or a name means a new project, an existing path means audit that project.

## Mode A: new project

1. Read the preset first: `~/Documents/PROJECTS/WEB 2/NPM/NUXT/agent-presets/map.json` plus the `README.md` in `_internal/` next to it. Note every rule id and what each one needs.
2. Ask the user WHAT we build today with the question tool. Offer profiles first: full-stack Nuxt plus Supabase, frontend-only Nuxt, landing page, backend or worker only. A profile pre-scopes the map by intent: landing page means no auth, no database, no dashboards, so every rule needing those is SKIP by default. Also ask for the project name and location (default `~/Documents/PROJECTS/WEB 2/NPM/NUXT/<name>` for Nuxt apps). Use `$ARGUMENTS` as the name if given.
3. Judge only the edge rules the profile leaves open. Each gets APPLIES or SKIP with one line of reason. Never install a package for a skipped rule.
4. Show the scope, the APPLIES list plus the SKIP list with reasons, and wait for yes before scaffolding. If the user cuts more, cut it.
5. Scaffold only the scoped rules. Follow the global working protocol in CLAUDE.md.
6. Scope audit before done: grep package.json and configs for packages of skipped rules. A skipped rule with installed packages is a FAIL, remove them. Report the audit.
7. Record the choice in the new project AGENTS.md under a short "Preset rules in use" section: profile, applied rules, skipped rules with reasons, exact gate commands for this stack (lint, typecheck, build, dev server, local DB) under a "Gates" subsection, plus a stamp with the map path, its rule count, and today's date. Future sessions read that instead of guessing, and the stamp tells them if the project predates newer rules.

## Mode B: audit an existing project

1. Read the preset plus the project's AGENTS.md, package.json, and configs.
2. Rebuild the scope from what the project is: which rules apply, which are skipped and why. If the project has a "Preset rules in use" record, compare against it. If the record is missing or its stamp is older than the current map, say so first.
3. Check every applied rule for violations, and every skipped rule for leftover packages or code that should not be there.
4. Report violations with file and line, skipped-but-present packages to remove, and record sections to add. Fix nothing without yes, unless the user said fix in the same breath.
