#!/usr/bin/env node
// create-quantoxt: scaffold a Quantoxt Nuxt project.
// Usage: npm create quantoxt@latest [app-name] [--profile=full-stack]
import { execSync } from 'node:child_process'
import {
  cpSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  readdirSync,
} from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { createInterface } from 'node:readline'

const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)

const PROFILES = ['full-stack', 'frontend-only', 'landing', 'backend-worker']

// rule package -> nuxt module name. Absent = library, install only.
const MODULE_LIST = [
  ['@nuxtjs/tailwindcss', '@nuxtjs/tailwindcss'],
  ['@nuxtjs/color-mode', '@nuxtjs/color-mode'],
  ['@nuxt/fonts', '@nuxt/fonts'],
  ['shadcn-nuxt', 'shadcn-nuxt'],
  ['@vueuse/nuxt', '@vueuse/nuxt'],
  ['@nuxtjs/supabase', '@nuxtjs/supabase'],
  ['@nuxtjs/seo', '@nuxtjs/seo'],
  ['@nuxtjs/sitemap', '@nuxtjs/sitemap'],
  ['@nuxtjs/robots', '@nuxtjs/robots'],
  ['nuxt-og-image', 'nuxt-og-image'],
  ['lenis', 'lenis/nuxt'],
]

function sh(cmd, cwd) {
  execSync(cmd, { cwd, stdio: 'inherit' })
}

function usage() {
  console.log('Usage: npm create quantoxt@latest [app-name] [--profile=full-stack]')
  console.log('Profiles: full-stack (default), frontend-only, landing, backend-worker.')
  console.log('No app-name scaffolds into the current folder (it must be empty).')
}

function splitSpec(spec) {
  const at = spec.startsWith('@') ? spec.indexOf('@', 1) : spec.indexOf('@')
  if (at === -1) return [spec, 'latest']
  return [spec.slice(0, at), spec.slice(at + 1)]
}

async function askProfile(cli) {
  if (cli) {
    if (!PROFILES.includes(cli)) {
      console.error(`Unknown profile: ${cli} (${PROFILES.join(', ')})`)
      process.exit(1)
    }
    return cli
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const ans = await new Promise((res) =>
    rl.question(`Profile [${PROFILES.join('/')}] (default full-stack): `, res),
  )
  rl.close()
  const p = (ans || 'full-stack').trim()
  if (!PROFILES.includes(p)) {
    console.error(`Unknown profile: ${p}`)
    process.exit(1)
  }
  return p
}

const args = process.argv.slice(2)
if (args.includes('--help') || args.includes('-h')) {
  usage()
  process.exit(0)
}
const profileFlag = args.find((a) => a.startsWith('--profile='))
const nameArg = args.find((a) => !a.startsWith('--'))
const profile = await askProfile(profileFlag ? profileFlag.split('=')[1] : undefined)

const dir = nameArg ? resolve(process.cwd(), nameArg) : process.cwd()
const appName = nameArg || dir.split('/').filter(Boolean).pop()
if (existsSync(dir) && readdirSync(dir).length > 0) {
  console.error(`Refusing: ${dir} exists and is not empty.`)
  process.exit(1)
}
mkdirSync(dir, { recursive: true })

// Preset is a dependency of this package, so its map.json ships with us.
const presetPkg = dirname(require.resolve('quantoxt-agent-presets'))
const map = JSON.parse(readFileSync(join(presetPkg, '..', 'preset', 'map.json'), 'utf8'))
let skips = new Set()
if (map.profiles && map.profiles[profile]) {
  skips = new Set(map.profiles[profile].skips || [])
} else {
  console.warn('WARNING: presets copy has no profiles; installing everything (full-stack equivalent). Clear npx cache and retry for profile support: rm -rf ~/.npm/_npx')
}
const kept = map.rules.filter((r) => !skips.has(r.id))
const keptIds = new Set(kept.map((r) => r.id))

// Packages: union of kept rule packages, keep-last wins on base name
// (rule lists can carry a stable and a beta spec for the same package).
const seen = new Map()
for (const r of kept) {
  for (const spec of r.packages || []) seen.set(splitSpec(spec)[0], spec)
}
// seo 6.1+ broke the top-level `site` key types; stay on 6.0.x until fixed.
if (seen.has('@nuxtjs/seo')) seen.set('@nuxtjs/seo', '@nuxtjs/seo@~6.0.1')

// Latest versions for the base toolchain.
const view = (pkg) => execSync(`npm view ${pkg} version --prefer-online`, { encoding: 'utf8' }).trim()
const nuxtVersion = view('nuxt')
const vueMajor = view('vue').split('.')[0]
const vueRouterMajor = view('vue-router').split('.')[0]
const oxlintVersion = view('oxlint')
const vuetscVersion = view('vue-tsc')
const compatDate = new Date().toISOString().slice(0, 10)

// Static template files. Placeholders filled after copy.
const templateDir = join(here, 'template')
for (const entry of readdirSync(templateDir)) {
  cpSync(join(templateDir, entry), join(dir, entry), { recursive: true })
}
const replaceIn = (rel, pairs) => {
  const p = join(dir, rel)
  let text = readFileSync(p, 'utf8')
  for (const [from, to] of pairs) text = text.replaceAll(from, to)
  writeFileSync(p, text)
}
replaceIn('wrangler.toml', [
  ['__APP_NAME__', appName],
  ['__COMPAT_DATE__', compatDate],
])

// package.json: base + rule packages + lint/typecheck toolchain.
const pkg = {
  name: appName,
  type: 'module',
  private: true,
  scripts: {
    build: 'nuxt build',
    dev: 'nuxt dev',
    generate: 'nuxt generate',
    preview: 'nuxt preview',
    postinstall: 'nuxt prepare',
    typecheck: 'vue-tsc --noEmit -p .nuxt/tsconfig.json',
    lint: 'oxlint',
    'lint:fix': 'oxlint --fix',
  },
  dependencies: {
    nuxt: `^${nuxtVersion}`,
    'quantoxt-agent-presets': '^0.1.1',
    'quantoxt-footer': 'latest',
    vue: `^${vueMajor}`,
    'vue-router': `^${vueRouterMajor}`,
  },
  devDependencies: {
    oxlint: `^${oxlintVersion}`,
    'vue-tsc': `^${vuetscVersion}`,
  },
}
for (const spec of seen.values()) {
  const [name, ver] = splitSpec(spec)
  pkg.dependencies[name] = ver
}
writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')

// Env files: written here, not templated, so the template .gitignore
// (which ignores them on purpose) does not block committing this package.
const envLocal = `# Local dev values. Never commit secrets here, this file stays out of git.
NUXT_PUBLIC_SITE_URL=http://localhost:3000

# Local Supabase (after \`supabase start\`). Confirm ports from its output.
SUPABASE_URL=http://127.0.0.1:55321
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
`
const envReal = `# Production values. Sourced at build and deploy time. Never commit.
NUXT_PUBLIC_SITE_URL=https://example.com
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
`
const envExample = `# Copy to .env (local) and .env.real (production), then fill in real values.
NUXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_URL=http://127.0.0.1:55321
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
`
writeFileSync(join(dir, '.env'), envLocal)
writeFileSync(join(dir, '.env.real'), envReal)
writeFileSync(join(dir, '.env.example'), envExample)

// nuxt.config: site placeholder, modules for this profile, tailwind entry.
// Written BEFORE install so postinstall prepare sees the real config.
const installed = new Set(Object.keys(pkg.dependencies))
const modules = MODULE_LIST.filter(([pkgName]) => installed.has(pkgName)).map(([, mod]) => mod)
const styling = keptIds.has('styling')
let config = `// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '${compatDate}',
  devtools: { enabled: true },
  srcDir: 'app/',
  site: {
    // TODO(launch): replace with the real domain. Verify fails until this is real.
    url: 'https://example.com',
  },
  modules: [
${modules.map((m) => `    '${m}',`).join('\n')}
  ]`
if (styling) config += `,
  css: ['~/assets/css/tailwind.css'],`
config += `
})
`
writeFileSync(join(dir, 'nuxt.config.ts'), config)

sh('npm install --prefer-online', dir)
// Explicit prepare as well: belt and braces for module type generation.
sh('npx nuxt prepare', dir)

// Folders the kept rules need.
const baseDirs = [
  'app/components',
  'app/pages',
  'app/layouts',
  'app/composables',
  'app/middleware',
  'app/plugins',
  'app/utils',
  'app/assets/css',
  'public',
]
for (const d of baseDirs) mkdirSync(join(dir, d), { recursive: true })
if (styling && !existsSync(join(dir, 'app/assets/css/tailwind.css'))) {
  writeFileSync(join(dir, 'app/assets/css/tailwind.css'), '@import "tailwindcss";\n')
}
if (keptIds.has('supabase')) {
  mkdirSync(join(dir, 'server', 'api'), { recursive: true })
  mkdirSync(join(dir, 'server', 'utils'), { recursive: true })
  mkdirSync(join(dir, 'supabase', 'migrations'), { recursive: true })
}

// Agent files: setup phase needs map + verify only.
mkdirSync(join(dir, '.agent', 'commands'), { recursive: true })
for (const f of ['map-project.md', 'verify.md']) {
  cpSync(join(presetPkg, '..', 'preset', 'commands', f), join(dir, '.agent', 'commands', f))
}

// Skills manifest: what this profile references, so the agent can install gaps.
const skills = [...new Set(kept.flatMap((r) => r.useSkills || []))].sort()
writeFileSync(join(dir, '.agent', 'skills.json'), JSON.stringify({ skills }, null, 2) + '\n')

// map.json at root, from the installed presets version so they always match.
cpSync(
  join(dir, 'node_modules', 'quantoxt-agent-presets', 'preset', 'map.json'),
  join(dir, 'map.json'),
)

// AGENTS.md stamp: how an agent entering clean gets oriented.
const agentsMd = `# AGENTS.md — ${appName} (profile: ${profile})

Scaffolded with create-quantoxt. Source of truth is map.json (${kept.length} rules active, ${skips.size} skipped for this profile).

Installed: ${modules.length ? modules.join(', ') : 'base only'}.
Skipped, do not install packages for these: ${skips.size ? [...skips].join(', ') : 'none'}.

## Gates (verify)
npm run lint (zero warnings), npm run typecheck, npm run build. Then a real browser check.

## Before launch
- Set site.url in nuxt.config.ts (currently the https://example.com placeholder).
- Run map-project with the agent to finish per-module setup (shadcn init, supabase init, module options).

## Skills
.agent/skills.json lists the skills these rules reference. Ensure each is installed: npx skills add <id>.

## Notes
- _internal/ is scratch. Secrets stay in _internal/accts.md and *.local.md (ignored).
- Ask on material decisions. Record durable learnings in _internal/.
`
writeFileSync(join(dir, 'AGENTS.md'), agentsMd)

console.log('')
console.log(`Done. ${nameArg ? `${nameArg}/ has` : 'This folder now has'} Nuxt ${nuxtVersion} (${profile}), map.json, _internal/ and agent presets.`)
console.log('Finish wiring with the agent: shadcn init, supabase init, module options.')
console.log(nameArg ? `Next: cd ${nameArg} && npm run dev` : 'Next: npm run dev')
