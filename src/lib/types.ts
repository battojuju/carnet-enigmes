import type { Scene } from './pixel'

export type Cat = 'proba' | 'stats' | 'ml'
export type Answer =
  | { kind: 'number'; value: number; tol?: number } // tol = absolute tolerance, default 1% of value
  | { kind: 'choice'; options: string[]; correct: number }
  | { kind: 'self' } // open question: reveal then self-grade
export type Step = { say: string; scene: Scene; dur?: number }
export type Exercise = {
  id: string
  title: string
  cat: Cat
  level: 1 | 2 | 3
  companies: string[] // where it is reported; ['Classique'] when not company-specific
  source: { label: string; url: string }
  prompt: string // French, short
  en: string // how it is asked in the interview
  hints: string[]
  answer: Answer
  solution: string // the final answer in one line
  method: { name: string; tip: string }
  steps: Step[]
  explain?: boolean // interview asks you to explain it: write first, then pick
}

export const CATS: Record<Cat, { label: string; ink: 'o' | 'b' | 'y' }> = {
  proba: { label: 'Proba', ink: 'o' },
  stats: { label: 'Stats', ink: 'b' },
  ml: { label: 'ML', ink: 'y' },
}
