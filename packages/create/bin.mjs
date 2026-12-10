#!/usr/bin/env node
// create-quantoxt: scaffold a Quantoxt Nuxt project.
// Usage: npm create quantoxt@latest my-app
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

const here = dirname(fileURLToPath(import.meta.url))

function sh(cmd, cwd) {
  execSync(cmd, { cwd, stdio: 'inherit' })
}

function usage() {
  console.log('Usage: npm create quantoxt@latest [app-name]')
  console.log('With a name: creates app-name/ with latest Nuxt 4, map.json, _internal/ and agent presets.')
  console.log('Without a name: scaffolds into the current folder (it must be empty).')
}

const arg = process.argv[2]
if (arg === '--help' || arg === '-h') {
  usage()
  process.exit(0)
}

const dir = arg ? resolve(process.cwd(), arg) : process.cwd()
const appName = arg || dir.split('/').filter(Boolean).pop()
if (existsSync(dir) && readdirSync(dir).length > 0) {
  console.error(`Refusing: ${dir} exists and is not empty.`)
  process.exit(1)
}
mkdirSync(dir, { recursive: true })

// Latest versions from the registry.
const nuxtVersion = execSync('npm view nuxt version', { encoding: 'utf8' }).trim()
const vueMajor = execSync('npm view vue version', { encoding: 'utf8' }).trim().split('.')[0]
const compatDate = new Date().toISOString().slice(0, 10)

// Template files, with placeholders filled in.
const templateDir = join(here, 'template')
for (const entry of readdirSync(templateDir)) {
  cpSync(join(templateDir, entry), join(dir, entry), { recursive: true })
}
const pkgPath = join(dir, 'package.json')
const pkgText = readFileSync(pkgPath, 'utf8')
  .replaceAll('__APP_NAME__', appName)
  .replaceAll('__NUXT_RANGE__', `^${nuxtVersion}`)
  .replaceAll('__VUE_RANGE__', `^${vueMajor}`)
writeFileSync(pkgPath, pkgText)

const configPath = join(dir, 'nuxt.config.ts')
writeFileSync(configPath, readFileSync(configPath, 'utf8').replaceAll('__COMPAT_DATE__', compatDate))

// Install: Nuxt, Vue, agent presets.
sh('npm install', dir)

// Preset files, copied from the installed version so they always match.
const presetPkg = join(dir, 'node_modules', 'quantoxt-agent-presets')
if (!existsSync(join(presetPkg, 'preset', 'map.json'))) {
  console.error('Could not find quantoxt-agent-presets in target node_modules.')
  process.exit(1)
}
cpSync(join(presetPkg, 'preset', 'map.json'), join(dir, 'map.json'))
mkdirSync(join(dir, '.opencode', 'commands'), { recursive: true })
mkdirSync(join(dir, '.opencode', 'agents'), { recursive: true })
for (const f of readdirSync(join(presetPkg, 'preset', 'commands'))) {
  cpSync(join(presetPkg, 'preset', 'commands', f), join(dir, '.opencode', 'commands', f))
}
for (const f of readdirSync(join(presetPkg, 'preset', 'agents'))) {
  cpSync(join(presetPkg, 'preset', 'agents', f), join(dir, '.opencode', 'agents', f))
}

console.log('')
console.log(`Done. ${arg ? `${arg}/ has` : 'This folder now has'} Nuxt ${nuxtVersion}, map.json, _internal/ and agent presets.`)
console.log(arg ? `Next: cd ${arg} && npm run dev` : 'Next: npm run dev')
