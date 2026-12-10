# @quantoxtinc/agent-presets

Nuxt preset map plus the agent commands that run it. No UI, no colors, no layout, so nothing to theme.

## Contains

- `preset/map.json`: 39 scoped rules for Nuxt projects.
- `preset/commands/map-project.md`: new-project plus audit modes, profiles, scope audit, AGENTS.md stamp.
- `preset/commands/agent-rush.md`: parallel worker rush, parent reviews and verifies.
- `preset/commands/verify.md`: lint, then typecheck, then build.
- `preset/agents/reviewer.md`: diff reviewer, real bugs only.

## Use

```ts
import { getRule, listRuleIds, profiles, ruleCount } from '@quantoxtinc/agent-presets'

console.log(ruleCount)
console.log(listRuleIds())
console.log(getRule('rls'))
console.log(profiles.landing.skips)
```

Drop the markdown files into `.opencode/commands/` and `.opencode/agents/`, or the matching Claude skills dir. Same text both sides.

## Rules

- Vue 3 peer only. No other peers.
- No components shipped. Nothing hardcoded, no classes to pass.
- SEO defaults locked: sitemap plus llms.txt on, `rel="noopener"`, branded anchors only, never `nofollow`.
- Never install a package for a skipped rule. Scope audit fails otherwise.
