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
const skips = new Set((map.profiles[profile] || { skips: [] }).skips)
const kept = map.rules.filter((r) => !skips.has(r.id))

// Packages: union of kept rule packages, keep-last wins on base name
// (rule lists can carry a stable and a beta spec for the same package).
const seen = new Map()
for (const r of kept) {
  for (const spec of r.packages || []) seen.set(splitSpec(spec)[0], spec)
}
const rulePkgs = [...seen.values()]

// Latest Nuxt + Vue for the base.
const nuxtVersion = execSync('npm view nuxt version', { encoding: 'utf8' }).trim()
const vueMajor = execSync('npm view vue version', { encoding: 'utf8' }).trim().split('.')[0]
const compatDate = new Date().toISOString().slice(0, 10)

// Static template files.
const templateDir = join(here, 'template')
for (const entry of readdirSync(templateDir)) {
  if (entry === 'package.json' || entry === 'nuxt.config.ts') continue
  cpSync(join(templateDir, entry), join(dir, entry), { recursive: true })
}

// package.json: base deps plus rule packages.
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
  },
  dependencies: {
    nuxt: `^${nuxtVersion}`,
    'quantoxt-agent-presets': 'latest',
    vue: `^${vueMajor}`,
    'vue-router': `^${vueMajor}`,
  },
}
for (const spec of rulePkgs) {
  const [name, ver] = splitSpec(spec)
  pkg.dependencies[name] = ver
}
writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')

sh('npm install', dir)

// nuxt.config: register module packages that are installed, in fixed order.
const installed = new Set(Object.keys(pkg.dependencies))
const modules = MODULE_LIST.filter(([pkgName]) => installed.has(pkgName)).map(([, mod]) => mod)
const styling = kept.some((r) => r.id === 'styling')
let config = `// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '${compatDate}',
  devtools: { enabled: true },
  srcDir: 'app/',
  modules: [
${modules.map((m) => `    '${m}',`).join('\n')}
  ]`
if (styling) config += `,
  css: ['~/assets/css/tailwind.css'],`
config += `
})
`
writeFileSync(join(dir, 'nuxt.config.ts'), config)

// Folders the kept rules need.
const baseDirs = ['app/components', 'app/pages', 'app/layouts', 'app/composables', 'app/middleware', 'app/assets/css']
for (const d of baseDirs) mkdirSync(join(dir, d), { recursive: true })
if (styling && !existsSync(join(dir, 'app/assets/css/tailwind.css'))) {
  writeFileSync(join(dir, 'app/assets/css/tailwind.css'), '@import "tailwindcss";\n')
}
if (kept.some((r) => r.id === 'supabase')) {
  mkdirSync(join(dir, 'server', 'api'), { recursive: true })
  mkdirSync(join(dir, 'supabase', 'migrations'), { recursive: true })
}

// Agent files: setup phase needs map + verify only.
mkdirSync(join(dir, '.agent', 'commands'), { recursive: true })
for (const f of ['map-project.md', 'verify.md']) {
  cpSync(join(presetPkg, '..', 'preset', 'commands', f), join(dir, '.agent', 'commands', f))
}

// map.json at root, from the installed presets version so they always match.
cpSync(
  join(dir, 'node_modules', 'quantoxt-agent-presets', 'preset', 'map.json'),
  join(dir, 'map.json'),
)

console.log('')
console.log(`Done. ${nameArg ? `${nameArg}/ has` : 'This folder now has'} Nuxt ${nuxtVersion} (${profile}), map.json, _internal/ and agent presets.`)
console.log('Finish wiring with the agent: shadcn init, supabase init, module options.')
console.log(nameArg ? `Next: cd ${nameArg} && npm run dev` : 'Next: npm run dev')
