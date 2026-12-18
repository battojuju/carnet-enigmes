// One ink per category, also inside the animations (DESIGN.md): in a Stats scene, only blue is a hue.
// Another category's ink in a scene is recoloured to a neutral, and captions that name it are rewritten to match.
// Scenes that genuinely need a palette (3+ hues, e.g. the rand7 grid) are left untouched.
import { makeG, type Ink, type Scene } from './pixel.ts'
import type { Exercise } from './types.ts'

type CatInk = 'o' | 'b' | 'y'
const MAP: Record<CatInk, Partial<Record<Ink, Ink>>> = {
  o: { b: 'k', y: 'm' },
  b: { o: 'b', b: 'k', y: 'm' },
  y: { o: 'q', b: 'k', y: 'q' },
}
const NAME: Partial<Record<Ink, [string, string]>> = { o: ['orange', 'orange'], b: ['bleu', 'bleue'], y: ['jaune', 'jaune'], k: ['noir', 'noire'], m: ['gris', 'grise'], q: ['jaune', 'jaune'] }
const FROM: Record<string, Ink> = { orange: 'o', bleu: 'b', jaune: 'y' }

const HUES: Ink[] = ['o', 'b', 'y', 'g', 'r']
export function huesOf(scene: Scene): Set<Ink> {
  const used = new Set<Ink>()
  const g = makeG((_x, _y, c) => { if (HUES.includes(c)) used.add(c) })
  for (const t of [0.8, 2, 1e9]) { try { scene(g, t) } catch { /* reported by the content checker */ } }
  return used
}

export const recolor = (scene: Scene, map: Partial<Record<Ink, Ink>>): Scene =>
  (g, t) => scene(makeG((x, y, c) => g.cell(x, y, map[c] ?? c)), t)

/** Rewrites colour words ("bleu", "orange", "jaunes"…) the same way the scene was recoloured. */
export function rewordColors(say: string, map: Partial<Record<Ink, Ink>>): string {
  return say.replace(/\b(orange|bleu|jaune)(e?)(s?)\b/gi, (w, base: string, fem: string, pl: string) => {
    const to = map[FROM[base.toLowerCase()]]
    if (!to) return w
    const [m, f] = NAME[to]!
    const out = (fem ? f : m) + (pl && !(fem ? f : m).endsWith('s') ? 's' : '')
    return w[0] === w[0].toUpperCase() ? out[0].toUpperCase() + out.slice(1) : out
  })
}

export function withCategoryInks(ex: Exercise, ink: CatInk): Exercise {
  const map = MAP[ink]
  return {
    ...ex,
    steps: ex.steps.map(st => {
      const hues = huesOf(st.scene)
      if (hues.size >= 3) return st // a palette scene: colours carry data
      return { ...st, scene: recolor(st.scene, map), say: rewordColors(st.say, map) }
    }),
  }
}
