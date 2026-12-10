# Quantoxt Packages

Shared building blocks for client sites. Each folder in `packages/` is an independent package.

Start: `@quantoxt/footer`, the standard footer credit link. Agents: `@quantoxt/agent-presets`, the Nuxt preset map plus commands.

## Use

List what is inside:

```bash
npm run list
```

Install only what you need. Each line installs one subfolder, not the whole repo:

```bash
npm i github:quantoxt/packages#main:packages/footer
npm i github:quantoxt/packages#main:packages/agent-presets
```

Or local during dev:

```bash
npm i ../PACKAGES/packages/footer
```

## Rules

- One package, one job.
- No hardcoded colors or layout. Accept classes via props.
- SEO defaults are locked: apex href, branded anchor, `rel="noopener"`, no `nofollow`.
