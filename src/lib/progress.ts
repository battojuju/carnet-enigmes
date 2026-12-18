// Progress = Leitner boxes + streak + XP. Pure functions; storage at the bottom.

export type Card = { box: number; due: string; seen: number; ok: number; last: string; lastOk?: boolean }
export type Progress = {
  cards: Record<string, Card>
  days: string[] // days with at least one finished exercise (YYYY-MM-DD)
  xp: number
  daily: { date: string; ids: string[]; reviews?: number } | null
}

// Box n comes back after INTERVALS[n] days. Wrong answer -> box 0 (tomorrow).
export const INTERVALS = [1, 3, 7, 21, 60]
export const DAILY_COUNT = 3

export const empty = (): Progress => ({ cards: {}, days: [], xp: 0, daily: null })

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const addDays = (day: string, n: number) => {
  const d = new Date(day + 'T12:00:00')
  d.setDate(d.getDate() + n)
  return today(d)
}

export const xpFor = (correct: boolean, level: number, hinted = false) => (correct ? (hinted ? 5 : 10) * level : 3)

// Right with hints = understood, not yet known: the card keeps its box instead of moving up.
export function grade(p: Progress, id: string, correct: boolean, level: number, day = today(), hinted = false): Progress {
  const prev = p.cards[id] ?? { box: 0, due: day, seen: 0, ok: 0, last: day }
  const box = !correct ? 0 : hinted ? prev.box : Math.min(prev.box + 1, INTERVALS.length - 1)
  const card: Card = { box, due: addDays(day, INTERVALS[box]), seen: prev.seen + 1, ok: prev.ok + (correct ? 1 : 0), last: day, lastOk: correct }
  return {
    ...p,
    cards: { ...p.cards, [id]: card },
    days: p.days.includes(day) ? p.days : [...p.days, day],
    xp: p.xp + xpFor(correct, level, hinted),
  }
}

// Consecutive days ending today (or yesterday, so the streak isn't "lost" before you play today).
export function streak(p: Progress, day = today()): number {
  const set = new Set(p.days)
  let d = set.has(day) ? day : addDays(day, -1)
  let n = 0
  while (set.has(d)) { n++; d = addDays(d, -1) }
  return n
}

// Today's set: due reviews first (most overdue), then unseen exercises in catalogue order.
// Frozen for the whole day so it doesn't reshuffle after each answer.
export function dailySet(p: Progress, allIds: string[], day = today()): { p: Progress; ids: string[] } {
  if (p.daily?.date === day) return { p, ids: p.daily.ids }
  const due = allIds
    .filter(id => p.cards[id] && p.cards[id].due <= day)
    .sort((a, b) => p.cards[a].due.localeCompare(p.cards[b].due))
  const fresh = allIds.filter(id => !p.cards[id])
  // shortcut: when everything is seen and nothing is due, fall back to least-recently-due cards.
  const rest = allIds.filter(id => p.cards[id] && p.cards[id].due > day)
    .sort((a, b) => p.cards[a].due.localeCompare(p.cards[b].due))
  const ids = [...due, ...fresh, ...rest].slice(0, DAILY_COUNT)
  const reviews = ids.filter(id => p.cards[id]).length
  return { p: { ...p, daily: { date: day, ids, reviews } }, ids }
}

export const level = (xp: number) => Math.floor(Math.sqrt(xp / 50)) + 1
/** Share of the way to the next level, 0..1 (level L starts at 50·(L−1)² XP). */
export const levelProgress = (xp: number) => {
  const L = level(xp), a = 50 * (L - 1) ** 2, b = 50 * L ** 2
  return (xp - a) / (b - a)
}
export const doneOn = (p: Progress, id: string, day = today()) => p.cards[id]?.last === day

// One more exercise after the daily set: next unseen, else most overdue.
export function extra(p: Progress, allIds: string[], day = today()): string | undefined {
  const pending = allIds.filter(id => !doneOn(p, id, day))
  return pending.find(id => !p.cards[id]) ?? pending.sort((a, b) => (p.cards[a]?.due ?? '').localeCompare(p.cards[b]?.due ?? ''))[0]
}

const KEY = 'carnet-enigmes:v1'
export function load(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...empty(), ...JSON.parse(raw) } : empty()
  } catch {
    return empty() // corrupted storage: start fresh rather than crash
  }
}
export function save(p: Progress) {
  try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* storage blocked or full: keep playing, progress just isn't kept */ }
}

// Only new or due cards move in Leitner / give XP; anything else is free practice.
export const counts = (p: Progress, id: string, day = today()) => !p.cards[id] || p.cards[id].due <= day
