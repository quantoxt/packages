import mapJson from '../preset/map.json' with { type: 'json' }

export interface PresetRule {
  id: string
  title: string
  packages?: string[]
  requirements: string[]
  useSkills?: string[]
}

interface PresetFile {
  preset: string
  nuxtVersion: number
  appRoot: string
  rules: PresetRule[]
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

// Profile pre-scopes from map-project: intent decides SKIP defaults.
// Edge rules stay open for judgment. Never install a package for a skipped rule.
export const profiles = {
  'full-stack': { skips: [] as string[] },
  'frontend-only': { skips: ['supabase', 'supabase-auth', 'rls', 'migrations', 'identifiers', 'foreign-keys', 'indexes', 'constraints', 'seeds', 'supabase-started'] as string[] },
  'landing': { skips: ['supabase', 'supabase-auth', 'rls', 'migrations', 'identifiers', 'foreign-keys', 'indexes', 'constraints', 'seeds', 'supabase-started', 'color-mode', 'vueuse'] as string[] },
  'backend-worker': { skips: ['components', 'social-cards', 'styling', 'premium', 'fonts', 'smooth-scroll', 'responsive', 'color-mode', 'transitions', 'contrast', 'motion', 'scrollbar'] as string[] },
} as const

export type ProfileName = keyof typeof profiles

// SEO defaults are locked, same policy as @quantoxt/footer.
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
