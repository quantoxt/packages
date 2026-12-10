import mapJson from '../preset/map.json' with { type: 'json' }

export interface PresetRule {
  id: string
  title: string
  packages?: string[]
  requirements: string[]
  useSkills?: string[]
}

export type ProfileName = 'full-stack' | 'frontend-only' | 'landing' | 'backend-worker'

interface PresetFile {
  preset: string
  nuxtVersion: number
  appRoot: string
  rules: PresetRule[]
  profiles: Record<ProfileName, { skips: string[] }>
}

const preset = (mapJson as PresetFile).preset
const nuxtVersion = (mapJson as PresetFile).nuxtVersion
const appRoot = (mapJson as PresetFile).appRoot
const rules = (mapJson as PresetFile).rules as PresetRule[]

export { appRoot, nuxtVersion, preset, rules }
export const presetName = preset
export const ruleCount = rules.length

export function listRuleIds(): string[] {
  return rules.map(r => r.id)
}

export function getRule(id: string): PresetRule | undefined {
  return rules.find(r => r.id === id)
}

// Profile pre-scopes from map.json: intent decides SKIP defaults.
// Edge rules stay open for judgment. Never install a package for a skipped rule.
export const profiles: Record<ProfileName, { skips: string[] }> = (mapJson as PresetFile).profiles

// SEO defaults are locked, same policy as quantoxt-footer.
// Sitemap plus llms.txt stay on. No nofollow, no keyword anchors.
export const seoDefaults = {
  sitemap: true,
  llmsTxt: true,
  robots: true,
  socialCards: true,
  nofollow: false,
} as const

// Markdown sources shipped with the package. Read them with fs or import as text.
export const paths = {
  map: './preset/map.json',
  mapProject: './preset/commands/map-project.md',
  agentRush: './preset/commands/agent-rush.md',
  verify: './preset/commands/verify.md',
  reviewer: './preset/agents/reviewer.md',
} as const
