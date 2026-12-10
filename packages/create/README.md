# create-quantoxt (beta)

Scaffold a Quantoxt Nuxt project in one command:

```bash
npm create quantoxt@latest my-app   # new folder
npm create quantoxt@latest          # current folder, must be empty
```

What you get in `my-app/`:
- Latest Nuxt 4 + Vue, `app/` srcDir
- `map.json` at root (39 scoped agent rules, copied from the installed presets version)
- `_internal/` folder for private notes (secrets pre-ignored)
- `.opencode/commands` + `.opencode/agents` from `quantoxt-agent-presets` (beta)
- `quantoxt-agent-presets` installed as a dependency

Beta: template and flags may change. Pin a version once you rely on it:
`npm create quantoxt@0.1.0 my-app`.
