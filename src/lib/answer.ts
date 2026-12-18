// Parses "2/3", "0,667", "66.7%", "1/6" ... into a number. Returns null if not a number.
export function parseNum(raw: string): number | null {
  const s = raw.trim().replace(/\s/g, '').replace(',', '.')
  if (!s) return null
  const pct = s.endsWith('%')
  const body = pct ? s.slice(0, -1) : s
  const m = body.match(/^(-?\d*\.?\d+)(?:\/(-?\d*\.?\d+))?$/)
  if (!m) return null
  const v = m[2] !== undefined ? Number(m[1]) / Number(m[2]) : Number(m[1])
  if (!Number.isFinite(v)) return null
  return pct ? v / 100 : v
}

export const isClose = (got: number, want: number, tol?: number) =>
  Math.abs(got - want) <= (tol ?? Math.max(Math.abs(want) * 0.01, 1e-9))
