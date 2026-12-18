// Tiny pixel-art engine: a 48x27 cell grid, a 3x5 font, and reusable animated scenes.
// A Scene is (g, t) => void, where t = seconds since the slide started. Scenes clamp, so t=Infinity is the final frame.

export const COLS = 48
export const ROWS = 27

export const INK = {
  k: '#1d1a17', // ink
  o: '#ff5a1f', // proba
  b: '#2563eb', // stats
  y: '#ffd23f', // ml
  q: '#d99a00', // ml ink on canvas (darker, readable as data)
  g: '#12a37a', // right
  r: '#e0323c', // wrong
  w: '#fffdf6', // paper
  s: '#e8e1cf', // soft
  m: '#a39a86', // muted
} as const
export type Ink = keyof typeof INK

export const FONT: Record<string, string> = {
  '0': '.##/#.#/#.#/#.#/##.', '1': '.#./##./.#./.#./###', '2': '###/..#/###/#../###', '3': '###/..#/.##/..#/###',
  '4': '#.#/#.#/###/..#/..#', '5': '###/#../###/..#/###', '6': '###/#../###/#.#/###', '7': '###/..#/..#/.#./.#.',
  '8': '###/#.#/###/#.#/###', '9': '###/#.#/###/..#/###',
  A: '.#./#.#/###/#.#/#.#', B: '##./#.#/##./#.#/##.', C: '.##/#../#../#../.##', D: '##./#.#/#.#/#.#/##.',
  E: '###/#../##./#../###', F: '###/#../##./#../#..', G: '.##/#../#.#/#.#/.##', H: '#.#/#.#/###/#.#/#.#',
  I: '###/.#./.#./.#./###', J: '..#/..#/..#/#.#/.#.', K: '#.#/#.#/##./#.#/#.#', L: '#../#../#../#../###',
  M: '#.#/###/###/#.#/#.#', N: '##./#.#/#.#/#.#/#.#', O: '.#./#.#/#.#/#.#/.#.', P: '##./#.#/##./#../#..',
  Q: '.#./#.#/#.#/##./.##', R: '##./#.#/##./#.#/#.#', S: '.##/#../.#./..#/##.', T: '###/.#./.#./.#./.#.',
  U: '#.#/#.#/#.#/#.#/###', V: '#.#/#.#/#.#/#.#/.#.', W: '#.#/#.#/###/###/#.#', X: '#.#/#.#/.#./#.#/#.#',
  Y: '#.#/#.#/.#./.#./.#.', Z: '###/..#/.#./#../###',
  ' ': '.../.../.../.../...', '.': '.../.../.../.../.#.', ',': '.../.../.../.#./#..', '/': '..#/..#/.#./#../#..',
  '=': '.../###/.../###/...', '+': '.../.#./###/.#./...', '-': '.../.../###/.../...', '?': '###/..#/.#./.../.#.',
  '!': '.#./.#./.#./.../.#.', '%': '#.#/..#/.#./#../#.#', '(': '.#./#../#../#../.#.', ')': '.#./..#/..#/..#/.#.',
  ':': '.../.#./.../.#./...', '>': '#../.#./..#/.#./#..', '<': '..#/.#./#../.#./..#', '^': '.#./#.#/.../.../...',
  '*': '#.#/.#./#.#/.../...', '_': '.../.../.../.../###', "'": '.#./.#./.../.../...', '~': '.../##./#.#/.##/...',
}

export type G = {
  cell(x: number, y: number, c: Ink): void
  rect(x: number, y: number, w: number, h: number, c: Ink): void
  frame(x: number, y: number, w: number, h: number, c: Ink): void
  line(x0: number, y0: number, x1: number, y1: number, c: Ink, upto?: number): void
  text(s: string, x: number, y: number, c: Ink, scale?: number): void
  ctext(s: string, y: number, c: Ink, scale?: number, cx?: number): void
}
export type Scene = (g: G, t: number) => void

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase()
export const textW = (s: string, scale = 1) => (norm(s).length * 4 - 1) * scale

export function makeG(draw: (x: number, y: number, c: Ink) => void): G {
  const g: G = {
    cell: (x, y, c) => { if (x >= 0 && y >= 0 && x < COLS && y < ROWS) draw(Math.round(x), Math.round(y), c) },
    rect: (x, y, w, h, c) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) g.cell(x + i, y + j, c) },
    frame: (x, y, w, h, c) => {
      for (let i = 0; i < w; i++) { g.cell(x + i, y, c); g.cell(x + i, y + h - 1, c) }
      for (let j = 0; j < h; j++) { g.cell(x, y + j, c); g.cell(x + w - 1, y + j, c) }
    },
    line: (x0, y0, x1, y1, c, upto = 1) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)
      for (let i = 0; i <= n * upto; i++) g.cell(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c)
    },
    text: (s, x, y, c, scale = 1) => {
      ;[...norm(s)].forEach((ch, k) => {
        const rows = (FONT[ch] ?? FONT['?']).split('/')
        rows.forEach((row, j) => [...row].forEach((p, i) => {
          if (p === '#') g.rect(x + (k * 4 + i) * scale, y + j * scale, scale, scale, c)
        }))
      })
    },
    ctext: (s, y, c, scale = 1, cx = COLS / 2) => g.text(s, Math.round(cx - textW(s, scale) / 2), y, c, scale),
  }
  return g
}

// ---------- timing helpers ----------
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x))
/** progress 0..1 of an animation starting at `start` seconds lasting `dur` */
export const prog = (t: number, start = 0, dur = 1) => clamp01((t - start) / dur)
/** how many of n items are visible if one appears every `every` seconds */
export const count = (t: number, n: number, every = 0.25, start = 0) => Math.min(n, Math.max(0, Math.floor((t - start) / every) + 1))
const blink = (t: number) => Math.floor(t * 3) % 2 === 0

// ---------- sprites ----------
export function coin(g: G, x: number, y: number, face: string, c: Ink = 'y') {
  // 5x5 round-ish coin with a letter
  g.rect(x + 1, y, 3, 5, c); g.rect(x, y + 1, 5, 3, c)
  g.text(face, x + 1, y, 'k')
}
const PIPS: Record<number, [number, number][]> = {
  1: [[2, 2]], 2: [[0, 0], [4, 4]], 3: [[0, 0], [2, 2], [4, 4]], 4: [[0, 0], [4, 0], [0, 4], [4, 4]],
  5: [[0, 0], [4, 0], [2, 2], [0, 4], [4, 4]], 6: [[0, 0], [4, 0], [0, 2], [4, 2], [0, 4], [4, 4]],
}
export function die(g: G, x: number, y: number, n: number, c: Ink = 'w', edge: Ink = 'k') {
  g.rect(x, y, 7, 7, c); g.frame(x, y, 7, 7, edge)
  for (const [i, j] of PIPS[n] ?? []) g.cell(x + 1 + i, y + 1 + j, 'k')
}
export function door(g: G, x: number, y: number, state: 'closed' | 'goat' | 'car', c: Ink = 'b', num?: number) {
  g.frame(x, y, 7, 11, 'k')
  if (state === 'closed') {
    g.rect(x + 1, y + 1, 5, 9, c)
    g.cell(x + 5, y + 6, 'k')
    if (num) g.text(String(num), x + 2, y + 2, 'w')
  } else if (state === 'goat') {
    g.rect(x + 1, y + 1, 5, 9, 's')
    // goat: body, head, horns, legs
    g.rect(x + 1, y + 6, 4, 2, 'm'); g.rect(x + 4, y + 4, 2, 2, 'm'); g.cell(x + 4, y + 3, 'k'); g.cell(x + 5, y + 3, 'k')
    g.cell(x + 1, y + 8, 'k'); g.cell(x + 4, y + 8, 'k')
  } else {
    g.rect(x + 1, y + 1, 5, 9, 's')
    g.rect(x + 1, y + 6, 5, 2, 'r'); g.rect(x + 2, y + 5, 3, 1, 'r'); g.cell(x + 2, y + 8, 'k'); g.cell(x + 4, y + 8, 'k')
  }
}
export function person(g: G, x: number, y: number, c: Ink = 'k') {
  g.cell(x + 1, y, c); g.rect(x, y + 1, 3, 2, c); g.cell(x, y + 3, c); g.cell(x + 2, y + 3, c)
}

// ---------- reusable scenes ----------
type Hl = number[] | ((i: number) => boolean)
const isHl = (hl: Hl | undefined, i: number) => (typeof hl === 'function' ? hl(i) : hl?.includes(i) ?? false)

/** Big centered text lines, typed in */
export const big = (lines: string[], c: Ink = 'k', scale = 2): Scene => (g, t) => {
  const h = lines.length * 6 * scale - scale
  let y = Math.round((ROWS - h) / 2)
  let budget = Math.floor(t * 18)
  for (const l of lines) {
    const shown = l.slice(0, Math.max(0, budget)); budget -= l.length
    const x = Math.round(COLS / 2 - textW(l, scale) / 2)
    g.text(shown, x, y, c, scale); y += 6 * scale
  }
}

/** A row (or rows) of coins appearing one by one */
export const coins = (seq: string, o: { hl?: Hl; cols?: number; caption?: string; c?: Ink } = {}): Scene => (g, t) => {
  const cols = o.cols ?? Math.min(seq.length, 7)
  const rows = Math.ceil(seq.length / cols)
  const x0 = Math.round((COLS - (cols * 6 - 1)) / 2)
  const y0 = o.caption ? 5 : Math.round((ROWS - (rows * 6 - 1)) / 2)
  const n = count(t, seq.length, 0.3)
  for (let i = 0; i < n; i++) {
    const hl = isHl(o.hl, i)
    coin(g, x0 + (i % cols) * 6, y0 + Math.floor(i / cols) * 6, seq[i], hl ? 'o' : (o.c ?? 'y'))
  }
  if (o.caption && n === seq.length) g.ctext(o.caption, 19, 'k')
}

/** Dice appearing one by one, optional caption */
export const dice = (vals: number[], o: { hl?: Hl; caption?: string; every?: number } = {}): Scene => (g, t) => {
  const per = Math.min(vals.length, 6)
  const x0 = Math.round((COLS - (per * 8 - 1)) / 2)
  const n = count(t, vals.length, o.every ?? 0.35)
  for (let i = 0; i < n; i++) die(g, x0 + (i % per) * 8, 6 + Math.floor(i / per) * 8, vals[i], isHl(o.hl, i) ? 'o' : 'w')
  if (o.caption && n === vals.length) g.ctext(o.caption, 20, 'k')
}

/** Sample-space grid (e.g. 6x6 for two dice). color(i,j) decides each cell; cells fill row by row. */
export const space = (
  w: number, h: number,
  color: (i: number, j: number) => Ink | null,
  o: { labels?: boolean; caption?: string; size?: number; every?: number } = {},
): Scene => (g, t) => {
  const lab = o.labels ? 6 : 0, cap = o.caption ? 6 : 0
  const fits = (s: number) => h * (s + 1) - 1 + lab + cap <= ROWS - 2 && w * (s + 1) - 1 + lab <= COLS - 2
  const s = o.size ?? ([3, 2, 1].find(fits) ?? 1)
  const W = w * (s + 1) - 1, H = h * (s + 1) - 1
  const x0 = Math.round((COLS - W + lab) / 2)
  const y0 = Math.round((ROWS - H - cap + lab) / 2)
  const n = Math.floor(t / (o.every ?? 0.04))
  if (o.labels) for (let i = 0; i < w; i++) { g.text(String(i + 1), x0 + i * (s + 1) + Math.floor((s - 3) / 2), y0 - 6, 'm') }
  if (o.labels) for (let j = 0; j < h; j++) { g.text(String(j + 1), x0 - 5, y0 + j * (s + 1) + Math.floor((s - 5) / 2), 'm') }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i
    const c = k <= n ? color(i, j) ?? 's' : 's'
    g.rect(x0 + i * (s + 1), y0 + j * (s + 1), s, s, c)
  }
  if (o.caption && n >= w * h) g.ctext(o.caption, y0 + H + 2, 'k')
}

/** Monty Hall style doors */
export const doors = (states: ('closed' | 'goat' | 'car')[], o: { pick?: number; arrowTo?: number; caption?: string } = {}): Scene => (g, t) => {
  const n = states.length
  const gap = n > 3 ? 2 : 6
  const x0 = Math.round((COLS - (n * (7 + gap) - gap)) / 2)
  states.forEach((s, i) => {
    const x = x0 + i * (7 + gap)
    const open = s !== 'closed' && t > 0.6 + i * 0.1
    door(g, x, 4, open ? s : 'closed', 'b', i + 1)
    if (o.pick === i) g.rect(x, 16, 7, 1, 'o')
    if (o.arrowTo === i && blink(t) && t > 1.2) { g.cell(x + 3, 18, 'g'); g.rect(x + 2, 19, 3, 1, 'g'); g.rect(x + 1, 20, 5, 1, 'g') }
  })
  if (o.caption && t > 1) g.ctext(o.caption, 22, 'k')
}

/** Probability tree: root on the left, up to 4 branches; each ends with "label leaf" on the right */
export const tree = (branches: { label: string; leaf: string; c?: Ink }[], o: { root?: string } = {}): Scene => (g, t) => {
  const rx = 2, ry = Math.floor(ROWS / 2) - 2
  g.text(o.root ?? '', rx, ry, 'k')
  const n = branches.length
  const tailW = Math.max(...branches.map(b => textW(b.label) + 4 + textW(b.leaf)))
  const x0 = rx + textW(o.root ?? '') + 1, x1 = COLS - 2 - tailW - 2
  branches.forEach((b, i) => {
    const y = Math.round(((i + 0.5) * ROWS) / n) - 2
    const p = prog(t, i * 0.4, 0.6)
    if (p <= 0) return
    g.line(x0, ry + 2, x1, y + 2, b.c ?? 'k', p)
    if (p >= 1) {
      g.text(b.label, x1 + 2, y, 'm')
      g.text(b.leaf, x1 + 2 + textW(b.label) + 4, y, b.c ?? 'k')
    }
  })
}

/** Bar chart growing from the bottom; optional x labels */
export const bars = (vals: number[], o: { hl?: Hl; labels?: string[]; c?: Ink; caption?: string } = {}): Scene => (g, t) => {
  const max = Math.max(...vals)
  const bw = Math.max(1, Math.floor((COLS - 4) / vals.length) - 1)
  const x0 = Math.round((COLS - vals.length * (bw + 1) + 1) / 2)
  const base = o.labels ? 20 : 23, H = base - (o.caption ? 6 : 2)
  const p = prog(t, 0, 1.2)
  vals.forEach((v, i) => {
    const h = Math.round((v / max) * H * p)
    g.rect(x0 + i * (bw + 1), base - h, bw, h, isHl(o.hl, i) ? 'o' : (o.c ?? 'b'))
    if (o.labels?.[i]) g.text(o.labels[i], x0 + i * (bw + 1) + Math.floor((bw - textW(o.labels[i])) / 2), base + 1, 'm')
  })
  g.rect(x0 - 1, base, vals.length * (bw + 1) + 1, 1, 'k')
  if (o.caption && p >= 1) g.ctext(o.caption, 1, 'k')
}

/** Plot y=f(x) cell by cell (x,y in [0,1] by default) */
export const curve = (
  fs: { f: (x: number) => number; c: Ink }[],
  o: { y0?: number; y1?: number; dots?: [number, number, Ink][]; caption?: string; xlabel?: string } = {},
): Scene => (g, t) => {
  const L = 3, R = COLS - 2, T = o.caption ? 7 : 2, B = o.xlabel ? ROWS - 7 : ROWS - 4
  const y0 = o.y0 ?? 0, y1 = o.y1 ?? 1
  g.rect(L, T, 1, B - T + 1, 'k'); g.rect(L, B, R - L, 1, 'k')
  const p = prog(t, 0, 1.6)
  const toY = (v: number) => B - 1 - ((v - y0) / (y1 - y0)) * (B - T - 1)
  for (const { f, c } of fs) {
    let prev: [number, number] | null = null
    for (let x = L + 1; x <= L + 1 + (R - L - 2) * p; x++) {
      const y = toY(f((x - L - 1) / (R - L - 2)))
      if (y >= T && y <= B - 1) {
        if (prev && Math.abs(prev[1] - y) > 1) g.line(prev[0], prev[1], x, y, c)
        g.cell(x, y, c); prev = [x, y]
      } else prev = null
    }
  }
  if (p >= 1) for (const [x, y, c] of o.dots ?? []) g.rect(L + 1 + x * (R - L - 2) - 1, toY(y) - 1, 3, 3, c)
  if (o.caption) g.ctext(o.caption, 1, 'k')
  if (o.xlabel) g.text(o.xlabel, R - textW(o.xlabel), B + 1, 'm')
}

/** Scatter points appear, then an optional line y=a+bx (in unit coords) */
export const scatter = (pts: [number, number, Ink?][], o: { line?: [number, number]; caption?: string } = {}): Scene => (g, t) => {
  const L = 3, R = COLS - 2, T = o.caption ? 7 : 2, B = ROWS - 3
  g.rect(L, T, 1, B - T + 1, 'k'); g.rect(L, B, R - L, 1, 'k')
  const n = count(t, pts.length, 0.06)
  const X = (x: number) => L + 2 + x * (R - L - 4), Y = (y: number) => B - 2 - y * (B - T - 3)
  pts.slice(0, n).forEach(([x, y, c]) => g.rect(X(x), Y(y), 2, 2, c ?? 'b'))
  if (o.line && n === pts.length) {
    const [a, b] = o.line
    g.line(X(0), Y(a), X(1), Y(a + b), 'o', prog(t, pts.length * 0.06, 0.8))
  }
  if (o.caption) g.ctext(o.caption, 1, 'k')
}

/** Small neural net: layers of nodes and edges; `hot` lights a layer index over time */
export const net = (layers: number[], o: { caption?: string; c?: Ink; flow?: boolean; dim?: (l: number, i: number) => boolean } = {}): Scene => (g, t) => {
  const T = o.caption ? 7 : 2
  const xs = layers.map((_, l) => Math.round(6 + (l * (COLS - 12)) / (layers.length - 1)))
  const pos = (l: number, i: number) => [xs[l], Math.round(T + ((i + 0.5) * (ROWS - T - 2)) / layers[l])] as const
  const hot = o.flow ? Math.floor(t * 1.5) % (layers.length + 1) : -1
  for (let l = 0; l < layers.length - 1; l++)
    for (let i = 0; i < layers[l]; i++) for (let j = 0; j < layers[l + 1]; j++) {
      const [a, b] = pos(l, i), [c, d] = pos(l + 1, j)
      const off = o.dim?.(l, i) || o.dim?.(l + 1, j)
      if (!off) g.line(a + 1, b, c - 1, d, l === hot ? 'o' : 's')
    }
  layers.forEach((n, l) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = pos(l, i)
      const off = o.dim?.(l, i)
      g.rect(x - 1, y - 1, 3, 3, off ? 's' : l === hot ? 'o' : (o.c ?? 'k'))
    }
  })
  if (o.caption) g.ctext(o.caption, 1, 'k')
}

/** Balls in a row/urn, appear one by one */
export const balls = (cs: Ink[], o: { cols?: number; caption?: string; every?: number } = {}): Scene => (g, t) => {
  const cols = o.cols ?? Math.min(cs.length, 12)
  const rows = Math.ceil(cs.length / cols)
  const x0 = Math.round((COLS - (cols * 4 - 1)) / 2)
  const y0 = Math.round((ROWS - (rows * 4 - 1)) / 2) - (o.caption ? 3 : 0)
  const n = count(t, cs.length, o.every ?? 0.08)
  for (let i = 0; i < n; i++) {
    const x = x0 + (i % cols) * 4, y = y0 + Math.floor(i / cols) * 4
    g.rect(x, y + 1, 3, 1, cs[i]); g.rect(x + 1, y, 1, 3, cs[i]); g.cell(x + 1, y + 1, cs[i])
  }
  if (o.caption && n === cs.length) g.ctext(o.caption, Math.min(ROWS - 6, y0 + rows * 4 + 2), 'k')
}

/** People in a grid; hl marks some */
export const crowd = (n: number, o: { hl?: Hl; cols?: number; caption?: string } = {}): Scene => (g, t) => {
  const cols = o.cols ?? 10
  const rows = Math.ceil(n / cols)
  const x0 = Math.round((COLS - (cols * 4 - 1)) / 2), y0 = 2
  const k = count(t, n, 0.05)
  for (let i = 0; i < k; i++) person(g, x0 + (i % cols) * 4, y0 + Math.floor(i / cols) * 5, isHl(o.hl, i) ? 'o' : 'k')
  if (o.caption && k === n) g.ctext(o.caption, Math.min(ROWS - 6, y0 + rows * 5 + 1), 'k')
}

/** Deterministic RNG so animations are the same on every replay */
export const rng = (seed = 1) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

/** Draw several scenes on top of each other, optionally delayed */
export const layer = (...ss: (Scene | [Scene, number])[]): Scene => (g, t) =>
  ss.forEach(s => (Array.isArray(s) ? s[0](g, t - s[1]) : s(g, t)))

/** Caption at the bottom */
export const caption = (s: string, c: Ink = 'k', y = ROWS - 6): Scene => (g, t) => { if (t > 0.3) g.ctext(s, y, c) }
