import { PROBA } from './proba'
import { STATSML } from './statsml'
import type { Exercise } from '../lib/types'

// Interleave categories so the daily set mixes proba and stats/ML.
const mix = (a: Exercise[], b: Exercise[]) => Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean) as Exercise[]
export const EXERCISES: Exercise[] = mix(PROBA, STATSML)
