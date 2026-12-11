// Terminal UI kit for create-quantoxt.
// Zero dependencies. Degrades: no color (NO_COLOR / not a TTY / FORCE_COLOR=0),
// ASCII glyphs (non-UTF-8 locale), plain mode (CI / piped stdout / --verbose).

const env = process.env

const hasUnicode = () => {
  if (env.QUANTOXT_ASCII === '1') return false
  if (process.platform === 'win32') return Boolean(env.WT_SESSION || env.TERM_PROGRAM)
  const l = `${env.LC_ALL || ''}${env.LC_CTYPE || ''}${env.LANG || ''}`.toLowerCase()
  return l.includes('utf')
}

const colorDepth = () => 0; // Bold stays available: it is monochrome-safe, unlike colour.
// Off in pipes, CI, dumb terms, or under NO_COLOR, where escapes are junk.
const boldOK = () => {
  if (env.NO_COLOR || env.FORCE_COLOR === '0') return false;
  if (!process.stdout.isTTY || env.TERM === 'dumb') return false;
  return true;
}; // Monochrome by design: no brand purple, no ANSI colour anywhere.
// Layout (rails, glyphs, spacing) carries the structure, not hue.

export const caps = {
  unicode: hasUnicode(),
  depth: colorDepth(),
  tty: Boolean(process.stdout.isTTY),
  bold: boldOK(),
  // Plain mode: no spinners, no redraw. Logs stay readable in CI and in pipes.
  plain: Boolean(env.CI) || !process.stdout.isTTY || env.QUANTOXT_PLAIN === '1',
  cols: process.stdout.columns || 80,
}

// --- palette -----------------------------------------------------------------
// Palettes retired: output is monochrome (depth is always 0, so no SGR emits).
// Tables stay for reference; layout carries the structure, not hue.
const DARK_RGB = {
  brand: [162, 89, 232],
  brandDeep: [139, 53, 214],
  ok: [74, 222, 128],
  err: [248, 113, 113],
  warn: [251, 191, 36],
  text: [231, 229, 228],
  muted: [168, 162, 158],
  faint: [120, 113, 108],
}
const DARK_256 = { brand: 141, brandDeep: 98, ok: 78, err: 203, warn: 221, text: 252, muted: 248, faint: 243 }
const LIGHT_RGB = {
  brand: [124, 58, 237],
  brandDeep: [109, 40, 217],
  ok: [22, 163, 74],
  err: [220, 38, 38],
  warn: [180, 83, 9],
  text: [28, 25, 23],
  muted: [87, 83, 78],
  faint: [100, 95, 88],
}
const LIGHT_256 = { brand: 93, brandDeep: 55, ok: 34, err: 160, warn: 130, text: 234, muted: 239, faint: 241 }
const RGB = DARK_RGB
const C256 = DARK_256

const sgr = (name) => {
  if (caps.depth === 3) {
    const [r, g, b] = RGB[name]
    return `\x1B[38;2;${r};${g};${b}m`
  }
  if (caps.depth === 2) return `\x1B[38;5;${C256[name]}m`
  return ''
}
const RESET = () => (caps.depth ? '\x1B[39m' : '')
const paint = (name) => (s) => `${sgr(name)}${s}${RESET()}`

export const c = {
  brand: paint('brand'),
  brandDeep: paint('brandDeep'),
  ok: paint('ok'),
  err: paint('err'),
  warn: paint('warn'),
  text: paint('text'),
  muted: paint('muted'),
  faint: paint('faint'),
  bold: (s) => (caps.bold ? `\x1B[1m${s}\x1B[22m` : s),
  dim: (s) => (caps.depth ? `\x1B[2m${s}\x1B[22m` : s),
  under: (s) => (caps.depth ? `\x1B[4m${s}\x1B[24m` : s),
}

// --- glyphs ------------------------------------------------------------------
const G_UNI = {
  rail: '│', pend: '◇', done: '◆', tick: '✓', cross: '■', dot: '·',
  cursor: '❯', arrow: '→', rule: '─', corner: '└', top: '┌',
  spin: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'],
}
const G_ASCII = {
  rail: '|', pend: 'o', done: '*', tick: 'v', cross: 'x', dot: '-',
  cursor: '>', arrow: '->', rule: '-', corner: '`', top: ',',
  spin: ['-', '\\', '|', '/'],
}
export const g = caps.unicode ? G_UNI : G_ASCII

const out = (s) => process.stdout.write(s)
export const nl = () => out('\n')

// --- masthead ----------------------------------------------------------------
// Three lines. A rounded Q with a tail, wordmark beside it. Never taller than
// this: a six-line ASCII mural is noise in a tool people run twenty times.
export function masthead(version, subtitle = 'Nuxt 4 scaffold, agent-ready') {
  if (!caps.unicode) {
    out(`\n  ${c.brand(c.bold('QUANTOXT'))} ${c.faint('create')}  ${c.faint(`v${version}`)}\n`)
    out(`  ${c.muted(subtitle)}\n\n`)
    return
  }
  out('\n')
  out(`  ${c.brand('╭───╮')}\n`)
  out(`  ${c.brand('│')} ${c.bold(c.brand('Q'))} ${c.brand('│')}   ${c.bold(c.text('QUANTOXT'))} ${c.faint(g.dot)} ${c.muted('create')}\n`)
  out(`  ${c.brandDeep('╰──╲╯')}   ${c.muted(subtitle)}   ${c.faint(`v${version}`)}\n`)
  out('\n')
}

// --- rail primitives ---------------------------------------------------------
export const rail = () => out(`${c.faint(g.rail)}\n`)

// A step that is still open (question, or work in flight).
export const stepOpen = (label) => out(`${c.brand(g.pend)}  ${c.bold(c.text(label))}\n`)

// A step that is settled, with its answer on the same line.
export const stepDone = (label, value, note) => {
  const head = `${label} ${g.dot} ${value}`
  const pad = ' '.repeat(Math.max(2, 34 - head.length))
  const tail = note ? `${pad}${c.faint(note)}` : ''
  out(`${c.brand(g.done)}  ${c.muted(label)} ${c.faint(g.dot)} ${c.text(value)}${tail}\n`)
}

export const item = (text, note) => {
  const pad = ' '.repeat(Math.max(2, 24 - text.length))
  const tail = note ? `${pad}${c.faint(note)}` : ''
  out(`${c.faint(g.rail)}  ${c.brand(g.tick)} ${c.text(text)}${tail}\n`)
}

export const line = (text = '') => out(text ? `${c.faint(g.rail)}  ${text}\n` : `${c.faint(g.rail)}\n`)

export const kv = (key, value, width = 10) =>
  out(`${c.faint(g.rail)}  ${c.muted(key.padEnd(width))} ${key ? c.text(value) : c.muted(value)}\n`)

export const note = (text) => out(`${c.faint(g.rail)}  ${c.faint(text)}\n`)

export const warn = (text) => out(`${c.warn(g.cross)}  ${c.warn(text)}\n`)

// --- spinner -----------------------------------------------------------------
// One line, redrawn in place: glyph, label, elapsed, and a sub-caption that
// shows the last meaningful line of the child process. Noise stays hidden
// unless the step fails or --verbose is on.
export function spinner(label) {
  const t0 = Date.now()
  const el = () => {
    const s = (Date.now() - t0) / 1000
    return s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`
  }
  let i = 0
  let caption = ''
  let timer = null
  let live = false

  const draw = () => {
    const frame = g.spin[i++ % g.spin.length]
    const head = `${c.brand(frame)}  ${c.bold(c.text(label))}  ${c.faint(el())}`
    const cap = caption ? `  ${c.faint(truncate(caption, caps.cols - label.length - 22))}` : ''
    out(`\x1B[2K\x1B[0G${head}${cap}`)
  }

  if (caps.plain) {
    out(`${c.brand(g.pend)}  ${c.bold(c.text(label))}\n`)
  } else {
    live = true
    out('\x1B[?25l')
    draw()
    timer = setInterval(draw, 80)
  }

  const stop = (glyph, paintFn, text, trail) => {
    if (live) {
      clearInterval(timer)
      out('\x1B[2K\x1B[0G\x1B[?25h')
      live = false
    }
    const tail = trail ? `  ${c.faint(trail)}` : ''
    out(`${paintFn(glyph)}  ${c.muted(label)} ${c.faint(g.dot)} ${c.text(text)}${tail}\n`)
  }

  return {
    caption(s) {
      caption = (s || '').trim()
      if (caps.plain && caption) out(`${c.faint(g.rail)}  ${c.faint(caption)}\n`)
    },
    succeed: (text, trail) => stop(g.done, c.brand, text, trail || el()),
    fail: (text) => stop(g.cross, c.err, text, el()),
    elapsed: el,
  }
}

// --- select ------------------------------------------------------------------
// Arrow-key list with a two-column body: value, then what it means. Renders the
// answer as one collapsed line so the transcript stays short.
export function selectRender(label, options, idx) {
  const lines = [`${c.brand(g.pend)}  ${c.bold(c.text(label))}`]
  const w = Math.max(...options.map((o) => o.value.length))
  for (let i = 0; i < options.length; i++) {
    const o = options[i]
    const on = i === idx
    const mark = on ? c.brand(g.cursor) : ' '
    const name = on ? c.bold(c.brand(o.value.padEnd(w))) : c.muted(o.value.padEnd(w))
    lines.push(`${c.faint(g.rail)}  ${mark} ${name}  ${c.faint(o.hint)}`)
  }
  lines.push(`${c.faint(g.rail)}  ${c.faint(`  arrows or 1-${options.length}, enter confirms, esc cancels`)}`)
  return lines
}

// --- blocks ------------------------------------------------------------------
export function ready(ms, app, stack) {
  const s = ms / 1000
  const t = s < 60 ? `${s.toFixed(1)}s` : `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`
  out(`${c.ok(g.done)}  ${c.bold(c.ok('Ready'))} ${c.faint(`in ${t}`)}\n`)
  out('\n')
  out(`   ${c.bold(c.text(app))}   ${c.faint(stack)}\n`)
}

export function section(title) {
  out('\n')
  out(`   ${c.bold(c.text(title))}\n`)
}

export function cmd(command, hint) {
  if (!hint) return out(`     ${c.brand(command)}\n`)
  out(`     ${c.brand(command.padEnd(28))}${c.faint(hint)}\n`)
}

export function bullet(text) {
  out(`     ${c.faint(g.dot)} ${c.muted(text)}\n`)
}

export function credit(width = 56) {
  const label = ' Website by Quantoxt Inc '
  const bar = g.rule.repeat(Math.max(0, width - label.length - 4))
  out('\n')
  out(`   ${c.faint(`${g.rule}${g.rule}`)}${c.muted(label)}${c.faint(bar)}\n`)
  out('\n')
}

// --- failure block -----------------------------------------------------------
export function failure({ title, meta, log = [], recover = [], logPath }) {
  out('\n')
  out(`${c.err(g.cross)}  ${c.bold(c.err(title))}${meta ? `   ${c.faint(meta)}` : ''}\n`)
  if (log.length) {
    out('\n')
    for (const l of log) out(`   ${c.faint(truncate(l, caps.cols - 6))}\n`)
  }
  if (recover.length) {
    out('\n')
    out(`   ${c.muted(recover[0])}\n`)
    for (const r of recover.slice(1)) out(`     ${c.brand(r)}\n`)
  }
  if (logPath) {
    out('\n')
    out(`   ${c.muted('Full log')}  ${c.faint(logPath)}\n`)
  }
  out('\n')
}

export function cancelled(wrote) {
  out('\n')
  out(`${c.warn(g.cross)}  ${c.warn('Cancelled.')} ${c.faint(wrote ? 'Files already written are left in place.' : 'Nothing was written.')}\n`)
  out('\n')
}

// --- util --------------------------------------------------------------------
export function truncate(s, n) {
  if (n <= 1) return ''
  return s.length <= n ? s : `${s.slice(0, n - 1)}…`
}

// Wrap a list of names onto rail lines under one key.
export function kvList(key, values, width = 10) {
  const avail = Math.max(24, caps.cols - width - 8)
  const rows = []
  let row = ''
  for (const v of values) {
    const piece = row ? `${row} ${g.dot} ${v}` : v
    if (piece.length > avail && row) {
      rows.push(row)
      row = v
    } else row = piece
  }
  if (row) rows.push(row)
  rows.forEach((r, i) => kv(i === 0 ? key : '', r, width))
}

// Only ever written to a real terminal: in a log or a pipe it is visible junk.
export const showCursor = () => {
  if (caps.tty) out('\x1B[?25h')
}
