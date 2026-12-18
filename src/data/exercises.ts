import { PROBA } from './proba'
import { PROBA2 } from './proba2'
import { PROBA3 } from './proba3'
import { STATSML } from './statsml'
import { STATS2 } from './stats2'
import { ML2 } from './ml2'
import { LLM } from './llm'
import { CATS, type Exercise } from '../lib/types'
import { withCategoryInks } from '../lib/inks'

// Interleave so the daily set mixes proba with stats/ML, and each batch with the others.
const mix = (...lists: Exercise[][]) =>
  Array.from({ length: Math.max(...lists.map(l => l.length)) }, (_, i) => lists.map(l => l[i])).flat().filter(Boolean) as Exercise[]
// Questions an interviewer wants explained out loud: you write your explanation before seeing the options.
const EXPLAIN = new Set([
  'p-value-eli5', 'l1-vs-l2-sparsity', 'attention-sqrt-dk', 'kv-cache', 'rlhf-vs-dpo', 'fair-coin-from-biased',
  'rand5-to-rand7', 'reservoir-sampling', 'sample-uniform-circle', 'adam-vs-adamw', 'flash-attention', 'rf-vs-boosting',
  'naive-bayes-naive', 'three-switches-bulbs', 'rope-45-min', 'confounder-ice-cream', 'dropout', 'data-leakage',
])
export const EXERCISES: Exercise[] = mix(mix(PROBA, PROBA2, PROBA3), mix(STATSML, STATS2, ML2, LLM))
  .map(e => withCategoryInks(EXPLAIN.has(e.id) ? { ...e, explain: true } : e, CATS[e.cat].ink))

// Fail fast if two batches reuse an id (progress is keyed by id).
const seen = new Set<string>()
for (const id of EXPLAIN) if (!EXERCISES.some(e => e.id === id)) throw new Error(`Unknown explain id: ${id}`)
for (const e of EXERCISES) {
  if (seen.has(e.id)) throw new Error(`Duplicate exercise id: ${e.id}`)
  seen.add(e.id)
}
