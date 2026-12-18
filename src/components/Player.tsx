import { useEffect, useRef, useState } from 'react'
import type { Step } from '../lib/types'
import { PixelScene } from './PixelScene'
import { Icon } from './Pix'

const DEFAULT_DUR = 5
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const typing = (el: EventTarget | null) => el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(el.tagName)

/** Slides + pixel animation, played like a short video. Starts when it scrolls into view. */
export function Player({ steps, ink }: { steps: Step[]; ink: string }) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [run, setRun] = useState(0) // bump to restart the current slide
  const box = useRef<HTMLDivElement>(null)
  const step = steps[i]
  const last = i === steps.length - 1

  // Autoplay begins the first time the screen is mostly visible (never under reduced motion).
  useEffect(() => {
    if (reduced()) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setPlaying(true); setRun(r => r + 1); io.disconnect() }
    }, { threshold: 0.6 })
    io.observe(box.current!)
    return () => io.disconnect()
  }, [])

  // Advance like a video; stop on the last slide so one click replays.
  useEffect(() => {
    if (!playing) return
    const id = setTimeout(() => (last ? setPlaying(false) : setI(i + 1)), (step.dur ?? DEFAULT_DUR) * 1000)
    return () => clearTimeout(id)
  }, [i, playing, last, step, run])

  const go = (n: number) => { setI(Math.max(0, Math.min(steps.length - 1, n))); setRun(r => r + 1) }
  const toggle = () => { if (last && !playing) { go(0); setPlaying(true) } else setPlaying(!playing) }

  // Page-level keys while the solution is open: ←/→ step, Space play/pause.
  const keys = useRef({ go, toggle, i })
  keys.current = { go, toggle, i }
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      const k = keys.current
      if (e.key === 'ArrowRight') k.go(k.i + 1)
      else if (e.key === 'ArrowLeft') k.go(k.i - 1)
      else if (e.key === ' ') { e.preventDefault(); k.toggle() }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [])

  return (
    <div className={`player ink-${ink}`} ref={box}>
      <div className="screen">
        <PixelScene scene={step.scene} playing={playing} startKey={`${i}-${run}`} label={step.say} />
      </div>
      <p className="say"><span className="say-n">{i + 1}/{steps.length}</span>{step.say}</p>
      <div className="controls">
        <button className="ibtn" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Étape précédente"><Icon name="prev" /></button>
        <button className="ibtn main" onClick={toggle} aria-label={playing ? 'Pause' : 'Lecture'}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <button className="ibtn" onClick={() => go(i + 1)} disabled={last} aria-label="Étape suivante"><Icon name="next" /></button>
        <button className="ibtn" onClick={() => go(i)} aria-label="Rejouer l'étape"><Icon name="replay" /></button>
        <span className="keys m">← → espace</span>
        <ol className="dots" aria-label="Étapes">
          {steps.map((_, k) => (
            <li key={k}><button className={k === i ? 'on' : k < i ? 'past' : ''} onClick={() => go(k)} aria-label={`Étape ${k + 1}`} aria-current={k === i ? 'step' : undefined} /></li>
          ))}
        </ol>
      </div>
    </div>
  )
}
