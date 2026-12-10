# Quantoxt Packages

Shared building blocks for client sites. Each folder in `packages/` is an independent package.

Start: `@quantoxt/footer`, the standard footer credit link. Agents: `@quantoxt/agent-presets`, the Nuxt preset map plus commands.

## Use

List what is inside:

```bash
npm run list
```

Or from GitHub Packages, one at a time:

```bash
npm i @quantoxt/footer
npm i @quantoxt/agent-presets
```

GitHub Packages needs auth even for public packages. In each client project add `.npmrc`:

```
@quantoxt:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Local: `export NODE_AUTH_TOKEN=<token with read:packages>`. CI: `NODE_AUTH_TOKEN: ${{ secrets.GITHUB_TOKEN }}`.

Or local during dev:

```bash
npm i ../PACKAGES/packages/footer
```

## Rules

- One package, one job.
- No hardcoded colors or layout. Accept classes via props.
- SEO defaults are locked: apex href, branded anchor, `rel="noopener"`, no `nofollow`.
