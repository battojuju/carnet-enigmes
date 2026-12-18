import { PROBA } from './proba'
import { PROBA2 } from './proba2'
import { PROBA3 } from './proba3'
import { STATSML } from './statsml'
import { STATS2 } from './stats2'
import { ML2 } from './ml2'
import { LLM } from './llm'
import type { Exercise } from '../lib/types'

// Interleave so the daily set mixes proba with stats/ML, and each batch with the others.
const mix = (...lists: Exercise[][]) =>
  Array.from({ length: Math.max(...lists.map(l => l.length)) }, (_, i) => lists.map(l => l[i])).flat().filter(Boolean) as Exercise[]
export const EXERCISES: Exercise[] = mix(mix(PROBA, PROBA2, PROBA3), mix(STATSML, STATS2, ML2, LLM))

// Fail fast if two batches reuse an id (progress is keyed by id).
const seen = new Set<string>()
for (const e of EXERCISES) {
  if (seen.has(e.id)) throw new Error(`Duplicate exercise id: ${e.id}`)
  seen.add(e.id)
}
