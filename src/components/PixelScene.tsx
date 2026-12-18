import { useEffect, useRef } from 'react'
import { COLS, ROWS, INK, makeG, type Scene } from '../lib/pixel'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function paint(cv: HTMLCanvasElement, scene: Scene, t: number) {
  const ctx = cv.getContext('2d')!
  // Fractional cell size, snapped per cell edge: even grid at any width.
  const W = Math.round(cv.clientWidth * devicePixelRatio)
  const H = Math.round((W * ROWS) / COLS)
  if (!W) return
  if (cv.width !== W) { cv.width = W; cv.height = H }
  const X = (i: number) => Math.round((i * W) / COLS), Y = (j: number) => Math.round((j * H) / ROWS)
  ctx.fillStyle = INK.w
  ctx.fillRect(0, 0, W, H)
  // faint printed grid: this is a puzzle booklet page
  ctx.fillStyle = '#efe8d6'
  for (let x = 1; x < COLS; x++) ctx.fillRect(X(x), 0, 1, H)
  for (let y = 1; y < ROWS; y++) ctx.fillRect(0, Y(y), W, 1)
  // Tiny cells (phones, thumbnails): drop the 1px gap so shapes and pixel text stay solid.
  const gap = W / COLS >= 10 ? 1 : 0
  const g = makeG((x, y, c) => { ctx.fillStyle = INK[c]; ctx.fillRect(X(x) + gap, Y(y) + gap, X(x + 1) - X(x) - gap, Y(y + 1) - Y(y) - gap) })
  scene(g, t)
}

/** Renders a Scene on a crisp pixel grid. `playing` drives time; `startKey` restarts it; `still` draws the final frame once. */
export function PixelScene({ scene, playing = false, startKey, label, still }: { scene: Scene; playing?: boolean; startKey?: unknown; label: string; still?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const t = useRef(0)

  useEffect(() => { t.current = still || reduced() ? 1e9 : 0 }, [startKey, still])

  useEffect(() => {
    const cv = ref.current!
    if (still) {
      const ro = new ResizeObserver(() => paint(cv, scene, 1e9))
      ro.observe(cv)
      return () => ro.disconnect()
    }
    let raf = 0, last = performance.now()
    const frame = (now: number) => {
      if (playing) t.current += (now - last) / 1000
      last = now
      paint(cv, scene, t.current)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [scene, playing, still])

  return <canvas ref={ref} className="pixel" role="img" aria-label={label} />
}
