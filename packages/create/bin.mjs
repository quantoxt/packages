#!/usr/bin/env node
// create-quantoxt: scaffold a Quantoxt Nuxt project.
// Usage: npm create quantoxt@latest [app-name] [--profile=full-stack]
import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import {
  cpSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
  readdirSync,
} from 'node:fs'
import { join, dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
import { createInterface, emitKeypressEvents } from 'node:readline'
import * as ui from './ui.mjs'

const { c, g } = ui
const execFileP = promisify(execFile)
const here = dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)
const VERSION = JSON.parse(readFileSync(join(here, 'package.json'), 'utf8')).version
const MIN_NODE = 20

const PROFILES = ['full-stack', 'frontend-only', 'landing', 'backend-worker']
const PROFILE_HINTS = {
  'full-stack': 'Nuxt + Supabase + SEO',
  'frontend-only': 'Nuxt UI, no Supabase',
  'landing': 'SEO + cards, minimal JS',
  'backend-worker': 'API + Supabase, no UI',
}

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

function usage() {
  ui.masthead(VERSION)
  ui.line(c.muted('npm create quantoxt@latest [app-name] [--profile=<name>]'))
  ui.line()
  ui.line(c.muted('Profiles'))
  for (const p of PROFILES) {
    ui.line(`  ${c.brand(p.padEnd(16))}${c.faint(PROFILE_HINTS[p])}`)
  }
  ui.line()
  ui.line(c.faint('No app-name scaffolds into the current folder, which must be empty.'))
  ui.line(c.faint('Set CI=1 for plain, unbuffered output. NO_COLOR and QUANTOXT_ASCII also honoured.'))
  ui.nl()
}

function splitSpec(spec) {
  const at = spec.startsWith('@') ? spec.indexOf('@', 1) : spec.indexOf('@')
  if (at === -1) return [spec, 'latest']
  return [spec.slice(0, at), spec.slice(at + 1)]
}

// User bailed out (Ctrl+C, Esc). main() turns this into one quiet line.
class Cancelled extends Error {
  constructor() {
    super('cancelled')
    this.code = 'CANCELLED'
  }
}

// A failure we can explain. Anything else falls through as an unexpected crash.
class Fail extends Error {
  constructor(title, { meta, log, recover, logPath } = {}) {
    super(title)
    this.code = 'FAIL'
    this.title = title
    this.meta = meta
    this.log = log || []
    this.recover = recover || []
    this.logPath = logPath
  }
}

async function askProfile(cli) {
  if (cli) {
    if (!PROFILES.includes(cli)) {
      throw new Fail(`Unknown profile: ${cli}`, {
        recover: ['Pick one of these:', `--profile=${PROFILES.join('  --profile=')}`],
      })
    }
    return cli
  }
  // Non-interactive (piped/CI/plain) keeps a typed prompt: redraw UIs are junk
  // in a log, and scripts must not hang.
  if (!process.stdin.isTTY || ui.caps.plain) {
    const rl = createInterface({ input: process.stdin, output: process.stdout })
    try {
      const ans = await new Promise((res, reject) => {
        let done = false
        rl.on('SIGINT', () => {
          if (!done) {
            done = true
            reject(new Cancelled())
          }
        })
        rl.on('close', () => {
          if (!done) {
            done = true
            res('')
          }
        })
        rl.question(`Profile [${PROFILES.join('/')}] (default full-stack): `, (a) => {
          if (!done) {
            done = true
            res(a)
          }
        })
      })
      const p = (ans || 'full-stack').trim()
      if (!PROFILES.includes(p)) throw new Fail(`Unknown profile: ${p}`)
      return p
    } finally {
      rl.close()
    }
  }
  // Interactive: arrow-key list, Enter to confirm.
  const options = PROFILES.map((value) => ({ value, hint: PROFILE_HINTS[value] }))
  return new Promise((res, reject) => {
    let idx = 0
    let settled = false
    const input = process.stdin
    const output = process.stdout
    emitKeypressEvents(input)
    if (input.isTTY) input.setRawMode(true)
    output.write('\x1B[?25l')
    const height = options.length + 2
    const render = (first = false) => {
      if (!first) output.write(`\x1B[${height}A`)
      for (const l of ui.selectRender('Profile', options, idx)) {
        output.write(`\x1B[0G\x1B[2K${l}\n`)
      }
    }
    render(true)
    const cleanup = () => {
      if (settled) return
      settled = true
      input.removeListener('keypress', onKey)
      if (input.isTTY) input.setRawMode(false)
      input.pause()
      output.write('\x1B[?25h')
    }
    // Collapse the open list back to one settled line.
    const collapse = () => {
      output.write(`\x1B[${height}A`)
      for (let i = 0; i < height; i++) output.write('\x1B[0G\x1B[2K\n')
      output.write(`\x1B[${height}A`)
    }
    const onKey = (_str, key = {}) => {
      if (key.name === 'up' || key.name === 'k') {
        idx = (idx + options.length - 1) % options.length
        render()
      } else if (key.name === 'down' || key.name === 'j') {
        idx = (idx + 1) % options.length
        render()
      } else if (key.name === 'return') {
        cleanup()
        collapse()
        res(PROFILES[idx])
      } else if (key.name === 'escape' || (key.ctrl && (key.name === 'c' || key.name === 'd'))) {
        cleanup()
        output.write('\n')
        reject(new Cancelled())
      } else if (/^[1-4]$/.test(_str || '')) {
        const n = Number(_str)
        if (n >= 1 && n <= options.length) {
          idx = n - 1
          render()
        }
      }
    }
    input.on('keypress', onKey)
  })
}

// Count real packages under node_modules, scopes included. Cheap enough to poll,
// and it is the only honest progress signal npm gives us through a pipe.
function countInstalled(dir) {
  const nm = join(dir, 'node_modules')
  if (!existsSync(nm)) return 0
  let n = 0
  for (const e of readdirSync(nm, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name === '.bin') continue
    if (e.name.startsWith('@')) {
      try {
        n += readdirSync(join(nm, e.name)).length
      } catch {
        /* raced with npm, skip */
      }
    } else if (!e.name.startsWith('.')) n += 1
  }
  return n
}

// Run a child, keep its output instead of dumping it. Plain mode streams it.
// onLine sees every line as it arrives; the kept tail drops npm's http chatter
// so a failure block shows causes, not a transcript of the registry.
function run(cmd, args, cwd, spin, onTick, onLine) {
  return new Promise((res, reject) => {
    const tail = []
    // Always pipe, never inherit. Plain mode echoes the chunks straight back
    // out, so CI still sees the stream AND a failure still has a real log to
    // write: inheriting gave us an empty one.
    const child = spawn(cmd, args, { cwd, stdio: ['ignore', 'pipe', 'pipe'], shell: false })
    const keep = (buf) => {
      if (ui.caps.plain) process.stdout.write(buf)
      for (const l of String(buf).split('\n')) {
        const line = l.trim()
        if (!line) continue
        if (onLine) onLine(line)
        if (line.startsWith('npm http')) continue
        tail.push(line)
      }
      while (tail.length > 40) tail.shift()
    }
    if (child.stdout) child.stdout.on('data', keep)
    if (child.stderr) child.stderr.on('data', keep)
    const timer = onTick && !ui.caps.plain ? setInterval(() => onTick(spin), 400) : null
    const finish = (fn, arg) => {
      if (timer) clearInterval(timer)
      fn(arg)
    }
    child.on('error', (err) => finish(reject, Object.assign(err, { tail })))
    child.on('close', (code) => {
      if (code === 0) finish(res, tail)
      else finish(reject, Object.assign(new Error(`${cmd} exited ${code}`), { tail, exitCode: code }))
    })
  })
}

async function main() {
  const args = process.argv.slice(2)
  if (args.includes('--help') || args.includes('-h')) {
    usage()
    return
  }
  if (args.includes('--version') || args.includes('-v')) {
    process.stdout.write(`${VERSION}\n`)
    return
  }

  const started = Date.now()
  ui.masthead(VERSION)

  // --- checks, before any question (nothing is more annoying than answering
  // --- four prompts and then being told the folder was dirty all along).
  const nodeMajor = Number(process.versions.node.split('.')[0])
  if (nodeMajor < MIN_NODE) {
    throw new Fail(`Node ${MIN_NODE} or newer is required`, {
      meta: `you have ${process.versions.node}`,
      recover: ['Upgrade Node, then run this again:', 'nvm install --lts'],
    })
  }

  const profileFlag = args.find((a) => a.startsWith('--profile='))
  const unknown = args.find((a) => a.startsWith('--') && !a.startsWith('--profile='))
  if (unknown) {
    throw new Fail(`Unknown flag: ${unknown}`, {
      recover: ['Supported flags:', '--profile=<name>   --help   --version'],
    })
  }
  const nameArg = args.find((a) => !a.startsWith('--'))
  const dir = nameArg ? resolve(process.cwd(), nameArg) : process.cwd()
  const appName = nameArg || dir.split('/').filter(Boolean).pop()
  const shown = nameArg ? `./${nameArg}` : './'

  const existing = existsSync(dir) ? readdirSync(dir) : []
  if (existing.length > 0) {
    const head = existing.slice(0, 6).join('   ')
    const more = existing.length > 6 ? `   +${existing.length - 6} more` : ''
    throw new Fail('That folder is not empty', {
      meta: shown,
      log: [head + more],
      recover: [
        'Pick another name, or scaffold into a new folder:',
        `npm create quantoxt@latest ${appName}-2`,
      ],
    })
  }

  ui.rail()
  ui.stepDone('Target', shown, nameArg ? 'new folder' : 'current folder, empty')

  const profile = await askProfile(profileFlag ? profileFlag.split('=')[1] : undefined)
  ui.stepDone('Profile', profile, PROFILE_HINTS[profile])

  // --- rules for this profile
  // Preset is a dependency of this package, so its map.json ships with us.
  const presetPkg = dirname(require.resolve('quantoxt-agent-presets'))
  const map = JSON.parse(readFileSync(join(presetPkg, '..', 'preset', 'map.json'), 'utf8'))
  let skips = new Set()
  if (map.profiles && map.profiles[profile]) {
    skips = new Set(map.profiles[profile].skips || [])
  } else {
    ui.warn('This presets copy has no profiles; installing everything (full-stack equivalent).')
    ui.note('Clear the npx cache and retry for profile support: rm -rf ~/.npm/_npx')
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

  // --- versions, resolved in parallel (five serial `npm view` calls were the
  // --- dead air at the start of every run).
  ui.rail()
  const vspin = ui.spinner('Resolving latest versions')
  // Short enough to survive truncation in an 80-column terminal.
  vspin.caption('5 packages, in parallel')
  // Short retries on purpose: npm's default backoff spins for minutes against a
  // dead registry, and "no network" is worth saying in seconds, not in minutes.
  const view = async (pkg) => {
    const { stdout } = await execFileP(
      'npm',
      [
        'view', pkg, 'version', '--prefer-online',
        '--fetch-retries=1',
        // Both ends, or npm rejects a max below its 10s default min.
        '--fetch-retry-mintimeout=2000',
        '--fetch-retry-maxtimeout=8000',
      ],
      { encoding: 'utf8' },
    )
    return stdout.trim()
  }
  let nuxtVersion, vueMajor, vueRouterMajor, oxlintVersion, vuetscVersion
  try {
    const [nuxtV, vueV, routerV, oxV, tscV] = await Promise.all(
      ['nuxt', 'vue', 'vue-router', 'oxlint', 'vue-tsc'].map(view),
    )
    nuxtVersion = nuxtV
    vueMajor = vueV.split('.')[0]
    vueRouterMajor = routerV.split('.')[0]
    oxlintVersion = oxV
    vuetscVersion = tscV
  } catch (err) {
    vspin.fail('no registry')
    const msg = String(err.stderr || err.message || '')
    const offline = /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|network/i.test(msg)
    // npm's tail is JSON punctuation and proxy advice; its head carries the cause.
    const useful = msg
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => /^npm (error|warn)/.test(l))
      .filter((l) => !/^npm error\s*[{}[\]"']*$/.test(l))
      .filter((l) => !/A complete log of this run/.test(l))
    throw new Fail(offline ? 'Cannot reach the npm registry' : 'Could not resolve package versions', {
      meta: (msg.match(/(ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT)[^\n]*/) || [])[0],
      log: useful.slice(0, 4),
      recover: ['Check your connection or registry setting, then run this again:', 'npm ping'],
    })
  }
  vspin.succeed(`nuxt ${nuxtVersion}`, `vue ${vueMajor} ${g.dot} oxlint ${oxlintVersion} ${g.dot} vue-tsc ${vuetscVersion}`)

  const compatDate = new Date().toISOString().slice(0, 10)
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
  const installed = new Set(Object.keys(pkg.dependencies))
  const modules = MODULE_LIST.filter(([pkgName]) => installed.has(pkgName)).map(([, mod]) => mod)
  const styling = keptIds.has('styling')
  const supabaseAuth = keptIds.has('supabase-auth')

  // --- the plan: what the next couple of minutes buys, shown before the wait.
  ui.rail()
  ui.stepOpen('Plan')
  ui.line()
  ui.kv('target', shown)
  ui.kv('nuxt', `${nuxtVersion}   ${c.faint(`compat ${compatDate}`)}`)
  ui.kv('rules', `${kept.length} active, ${skips.size} skipped`)
  ui.kvList('modules', modules.length ? modules.map((m) => m.replace(/^@nuxtjs?\//, '').replace(/\/nuxt$/, '')) : ['none'])
  ui.kv('extras', `map.json ${g.dot} AGENTS.md ${g.dot} .env x3 ${g.dot} wrangler.toml ${g.dot} _internal/`)
  ui.line()

  // --- scaffold
  ui.stepOpen('Scaffolding')
  mkdirSync(dir, { recursive: true })

  const templateDir = join(here, 'template')
  let fileCount = 0
  for (const entry of readdirSync(templateDir)) {
    cpSync(join(templateDir, entry), join(dir, entry), { recursive: true })
    fileCount += 1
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
  ui.item('template files', `${fileCount} entries`)

  writeFileSync(join(dir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')
  ui.item('package.json', `${Object.keys(pkg.dependencies).length} deps ${g.dot} ${Object.keys(pkg.devDependencies).length} dev`)

  // nuxt.config: site placeholder, modules for this profile, tailwind entry.
  // Written BEFORE install so postinstall prepare sees the real config.
  // Auth-bearing profiles must not force a global login redirect and must keep
  // private routes out of the sitemap (robots.txt is served by module default).
  const sitemapExcludes = ['/dashboard/**', '/admin/**', '/auth/**', '/login', '/signup', '/forgot-password', '/reset-password', '/verify-email']
  let config = `// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '${compatDate}',
  devtools: { enabled: true },
  srcDir: 'app/',
  site: {
    // TODO(launch): replace with the real domain. Verify fails until this is real.
    url: 'https://example.com',
    // TODO(launch): real site name. Titles and OG cards render %siteName until this is set.
    name: 'TODO(launch): site name',
  },
  modules: [
${modules.map((m) => `    '${m}',`).join('\n')}
  ]`
  if (supabaseAuth) config += `,
  supabase: {
    // No forced login: protect pages with named auth/guest middleware instead.
    redirect: false,
  },
  sitemap: {
    exclude: [${sitemapExcludes.map((r) => `'${r}'`).join(', ')}],
  }`
  if (styling) config += `,
  css: ['~/assets/css/tailwind.css'],`
  config += `
})
`
  writeFileSync(join(dir, 'nuxt.config.ts'), config)
  ui.item('nuxt.config.ts', `${modules.length} modules`)

  // Paths prepare needs: ui dir, tailwind entry, supabase dirs + types placeholder.
  // All BEFORE install so postinstall prepare resolves everything quietly.
  const baseDirs = [
    'app/components',
    'app/components/ui',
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
  // NOTE: no .gitkeep under app/components - Nuxt scans that tree as components
  // and chokes on it (ENOTDIR). Empty dirs exist on disk at scaffold time, which
  // is all prepare needs.
  if (styling && !existsSync(join(dir, 'app/assets/css/tailwind.css'))) {
    writeFileSync(join(dir, 'app/assets/css/tailwind.css'), '@import "tailwindcss";\n')
  }
  const trees = ['app/']
  if (keptIds.has('supabase')) {
    mkdirSync(join(dir, 'server', 'api'), { recursive: true })
    mkdirSync(join(dir, 'server', 'utils'), { recursive: true })
    mkdirSync(join(dir, 'supabase', 'migrations'), { recursive: true })
    writeFileSync(join(dir, 'supabase/migrations/.gitkeep'), '')
    mkdirSync(join(dir, 'app/types'), { recursive: true })
    if (!existsSync(join(dir, 'app/types/database.types.ts'))) {
      writeFileSync(
        join(dir, 'app/types/database.types.ts'),
        '// Placeholder until `supabase start` runs. Regenerate after every schema change:\n//   supabase gen types typescript --local > app/types/database.types.ts\n// (map-project does this for you.)\nexport type Database = unknown\n',
      )
    }
    trees.push('server/', 'supabase/')
  }
  trees.push('public/')
  ui.item('folders', trees.join(` ${g.dot} `))

  // Env files come after the install (below): not templated, so the template
  // .gitignore (which ignores them on purpose) does not block committing this
  // package, and postinstall prepare never sees the localhost site url.

  // Agent files: setup phase needs map + verify only.
  mkdirSync(join(dir, '.agent', 'commands'), { recursive: true })
  for (const f of ['map-project.md', 'verify.md']) {
    cpSync(join(presetPkg, '..', 'preset', 'commands', f), join(dir, '.agent', 'commands', f))
  }
  // Skills manifest: what this profile references, so the agent can install gaps.
  const skills = [...new Set(kept.flatMap((r) => r.useSkills || []))].sort()
  writeFileSync(join(dir, '.agent', 'skills.json'), JSON.stringify({ skills }, null, 2) + '\n')

  const agentsMd = `# AGENTS.md - ${appName} (profile: ${profile})

Scaffolded with create-quantoxt ${VERSION}. Source of truth is map.json (${kept.length} rules active, ${skips.size} skipped for this profile).

Installed: ${modules.length ? modules.join(', ') : 'base only'}.
Skipped, do not install packages for these: ${skips.size ? [...skips].join(', ') : 'none'}.

## Gates (verify)
npm run lint (zero warnings), npm run typecheck, npm run build. Then a real browser check.

## Before launch
- Set site.url and site.name in nuxt.config.ts (currently the https://example.com placeholder and a TODO name; titles render %siteName until the name is real).
- Replace the placeholder SUPABASE_KEY with the real anon key from supabase status (pages render without it, the database stays untouched until then).
- Replace every TODO(launch) SEO string: page titles, descriptions, OG card props, the EXAMPLE.COM line in app/components/OgImage/Default.satori.vue. (/llms.txt is auto-generated by the SEO module, no stub to maintain.)
- If you add dynamic routes (detail pages), register them as sitemap sources; robots.txt is served by default and points at /sitemap.xml.
- Run map-project with the agent to finish per-module setup (shadcn init, supabase init, module options).

## Skills
.agent/skills.json lists the skills these rules reference. Ensure each is installed: npx skills add <id>.

## Notes
- _internal/ is scratch. Secrets stay in _internal/accts.md and *.local.md (ignored).
- Ask on material decisions. Record durable learnings in _internal/.
`
  writeFileSync(join(dir, 'AGENTS.md'), agentsMd)
  ui.item('agent files', `AGENTS.md ${g.dot} .agent/ ${g.dot} skills.json`)

  // --- install
  ui.rail()
  const logPath = join(dir, '.quantoxt-create.log')
  const ispin = ui.spinner('Installing dependencies')
  ispin.caption('resolving dependency tree')
  let installTail = []
  // npm builds the whole tree in memory before it writes anything, so for the
  // first stretch node_modules does not exist and there is nothing to count.
  // --loglevel=http gives one line per registry request, which is the only
  // honest motion available during that phase.
  let fetching = ''
  let phase = ''
  try {
    installTail = await run(
      'npm',
      // http level only feeds the caption, and plain mode has no caption: there
      // it would just be several hundred extra lines on the user's screen.
      [
        'install', '--prefer-online', '--no-audit', '--no-fund',
        ...(ui.caps.plain ? [] : ['--loglevel=http']),
      ],
      dir,
      ispin,
      (s) => {
        // Last phase wins: once postinstall starts, the package count is done
        // moving and would otherwise sit frozen for the last stretch.
        if (phase) return s.caption(phase)
        const n = countInstalled(dir)
        if (n) s.caption(`${n} packages linked`)
        else if (fetching) s.caption(`fetching ${fetching}`)
      },
      (line) => {
        const m = line.match(/^npm http fetch \w+ \d+ https?:\/\/[^/]+\/(.+?)(?:\/|\s|$)/)
        if (m) fetching = decodeURIComponent(m[1]).replace(/^%40/, '@')
        if (/^npm (notice|info) run .*postinstall/.test(line)) phase = 'postinstall: nuxt prepare'
      },
    )
  } catch (err) {
    ispin.fail('failed')
    // Deprecation noise, bare code markers and npm's own log path crowd out
    // the one or two lines that actually say what went wrong.
    const tail = (err.tail || []).filter(
      (l) =>
        !l.startsWith('npm warn deprecated') &&
        !/^npm error \d+$/.test(l) &&
        !/^npm error\s*$/.test(l) &&
        !/A complete log of this run/.test(l),
    )
    writeFileSync(logPath, (err.tail || []).join('\n') + '\n')
    throw new Fail('Could not install dependencies', {
      meta: err.exitCode ? `npm exited ${err.exitCode}` : err.message,
      log: tail.slice(-6),
      recover: [
        'Your project files are written. Finish the install yourself:',
        `${nameArg ? `cd ${nameArg} && ` : ''}npm install`,
      ],
      logPath: relative(process.cwd(), logPath) || logPath,
    })
  }
  const addedLine = installTail.find((l) => /^added \d+ package/.test(l))
  const added = addedLine ? addedLine.match(/added (\d+)/)[1] : String(countInstalled(dir))
  ispin.succeed(`${added} packages`)

  // package.json postinstall already ran `nuxt prepare`. Only run it again if
  // that did not leave the types behind (0.3.x ran it twice, every time).
  if (!existsSync(join(dir, '.nuxt', 'tsconfig.json'))) {
    const pspin = ui.spinner('Preparing Nuxt')
    try {
      await run('npx', ['nuxt', 'prepare'], dir, pspin)
      pspin.succeed('types generated', '.nuxt/')
    } catch (err) {
      pspin.fail('prepare failed')
      writeFileSync(logPath, (err.tail || []).join('\n') + '\n')
      ui.note('Project files are in place. Run `npx nuxt prepare` yourself to finish types.')
    }
  } else {
    ui.stepDone('Prepared', 'types generated', '.nuxt/  via postinstall')
  }

  // Env files: written here, after install, so postinstall prepare never sees
  // the localhost site url. Not templated: the template .gitignore ignores
  // them on purpose, which would block committing this package.
  // The anon key is a placeholder (non-empty so the Supabase client builds and
  // pages render). Nothing reads or writes until map-project replaces it with
  // the real key from `supabase status`.
  writeFileSync(join(dir, '.env'), `# Local dev values. Never commit secrets here, this file stays out of git.
NUXT_PUBLIC_SITE_URL=http://localhost:3000

# Local Supabase (after \`supabase start\`). Confirm ports from its output.
SUPABASE_URL=http://127.0.0.1:55321
SUPABASE_KEY=replace-with-anon-key-from-supabase-status
SUPABASE_SERVICE_KEY=
`)
  writeFileSync(join(dir, '.env.real'), `# Production values. Sourced at build and deploy time. Never commit.
NUXT_PUBLIC_SITE_URL=https://example.com
SUPABASE_URL=
SUPABASE_KEY=replace-with-anon-key-from-supabase-status
SUPABASE_SERVICE_KEY=
`)
  writeFileSync(join(dir, '.env.example'), `# Copy to .env (local) and .env.real (production), then fill in real values.
# SUPABASE_KEY starts as a placeholder so pages render; replace it with the
# real anon key from \`supabase status\` before anything touches the database.
NUXT_PUBLIC_SITE_URL=http://localhost:3000
SUPABASE_URL=http://127.0.0.1:55321
SUPABASE_KEY=replace-with-anon-key-from-supabase-status
SUPABASE_SERVICE_KEY=
`)
  ui.item('env files', `.env ${g.dot} .env.real ${g.dot} .env.example`)

  // map.json at root, from the installed presets version so they always match.
  cpSync(
    join(dir, 'node_modules', 'quantoxt-agent-presets', 'preset', 'map.json'),
    join(dir, 'map.json'),
  )

  // --- done. Count the launch debt from the files actually written.
  const todoFiles = [
    'nuxt.config.ts',
    'app/pages/index.vue',
    'app/pages/privacy.vue',
    'app/pages/terms.vue',
    'app/components/OgImage/Default.satori.vue',
  ]
  let todos = 0
  for (const f of todoFiles) {
    const p = join(dir, f)
    if (!existsSync(p)) continue
    todos += (readFileSync(p, 'utf8').match(/TODO\(launch\)/g) || []).length
  }

  ui.rail()
  ui.ready(Date.now() - started, appName, `Nuxt ${nuxtVersion} ${g.dot} ${profile} ${g.dot} ${modules.length} modules`)
  ui.section('next')
  if (nameArg) ui.cmd(`cd ${nameArg}`)
  ui.cmd('npm run dev', `${g.arrow} http://localhost:3000`)
  ui.section('then, with your agent')
  ui.cmd('map-project', 'shadcn init, supabase init, module options')
  ui.cmd('verify', `lint ${g.dot} typecheck ${g.dot} build ${g.dot} browser proof`)
  ui.section('before launch')
  ui.bullet('site.url is still https://example.com  (nuxt.config.ts)')
  ui.bullet(`${todos} TODO(launch) marker${todos === 1 ? '' : 's'} to replace`)
  ui.credit()
}

// No top-level await: cancelling mid-prompt settles the promise instead of
// tripping Node's unsettled-TLA warning, and Cancelled exits 0 so npm stays quiet.
main().catch((err) => {
  ui.showCursor()
  if (err && err.code === 'CANCELLED') {
    ui.cancelled(false)
    process.exit(0)
  }
  if (err && err.code === 'FAIL') {
    ui.failure({
      title: err.title,
      meta: err.meta,
      log: err.log,
      recover: err.recover,
      logPath: err.logPath,
    })
    process.exit(1)
  }
  ui.failure({
    title: 'Unexpected failure',
    meta: err && err.code ? String(err.code) : undefined,
    log: String((err && err.stack) || err).split('\n').slice(0, 6),
    recover: ['Please report this with the lines above:', 'https://github.com/quantoxt/packages/issues'],
  })
  process.exit(1)
})
