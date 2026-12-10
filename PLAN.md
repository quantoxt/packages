# Plan

How fixes and features ship here.

## Rule

1. User reports a fix or asks for a feature: it goes to **Inbox** first. No building yet.
2. Before any build, present the **Proposed** list (shaped scope per item) and ask what to add or cut.
3. Only **Approved** items get built, then move to **Shipped** with the version that carried them.

## Inbox

(nothing pending)

## Proposed

(nothing awaiting approval)

## Approved

(nothing queued)

## Shipped

- create-quantoxt 0.3.3: arrow-key profile picker, quiet cancel (no TLA warning, no npm error dump).
- create-quantoxt 0.3.2: `--prefer-online` on view + install so `latest` resolves for real.
- create-quantoxt 0.3.1: presets pinned to `^0.1.1`, graceful fallback when a stale copy has no profiles.
- create-quantoxt 0.3.0: full-defaults scaffold (profile installs, modules, env files, wrangler, gates green).
- quantoxt-agent-presets 0.1.1: profiles as single source of truth in `map.json`.
- quantoxt-footer 0.1.0: agency credit component.
