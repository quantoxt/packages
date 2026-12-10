import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execSync } from 'node:child_process'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dir = join(root, 'packages')

const names = readdirSync(dir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort()

for (const name of names) {
  const pkgPath = join(dir, name, 'package.json')
  if (!existsSync(pkgPath)) continue
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
  if (pkg.private) {
    console.log(`skip ${pkg.name} (private)`)
    continue
  }
  let published = ''
  try {
    published = execSync(`npm view ${pkg.name}@${pkg.version} version`, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    published = ''
  }
  if (published === pkg.version) {
    console.log(`skip ${pkg.name}@${pkg.version} (already published)`)
    continue
  }
  console.log(`publish ${pkg.name}@${pkg.version}`)
  execSync(`npm publish --workspace ${pkg.name}`, { cwd: root, stdio: 'inherit' })
}
