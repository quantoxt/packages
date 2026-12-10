import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'packages')
const repo = 'github:quantoxt/packages#main'

const names = readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()

for (const name of names) {
  const pkgPath = join(dir, name, 'package.json')
  if (!existsSync(pkgPath)) continue
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  console.log(`${pkg.name}@${pkg.version}`)
  console.log(`  ${pkg.description || ''}`)
  console.log(`  dir: packages/${name}`)
  console.log(`  install: npm i ${repo}:packages/${name}`)
  console.log('')
}
