import { useEffect, useState } from 'react'
import type { Step } from '../lib/types'
import { PixelScene } from './PixelScene'
import { Icon } from './Pix'

const DEFAULT_DUR = 5

/** Slides + pixel animation, played like a short video. */
export function Player({ steps, ink }: { steps: Step[]; ink: string }) {
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [run, setRun] = useState(0) // bump to restart the current slide
  const step = steps[i]
  const last = i === steps.length - 1

  // Autoplay: advance like a video; stop on the last slide.
  useEffect(() => {
    if (!playing || last) return
    const id = setTimeout(() => setI(i + 1), (step.dur ?? DEFAULT_DUR) * 1000)
    return () => clearTimeout(id)
  }, [i, playing, last, step, run])

  const go = (n: number) => { setI(Math.max(0, Math.min(steps.length - 1, n))); setRun(r => r + 1) }

  return (
    <div className={`player ink-${ink}`} onKeyDown={e => {
      if (e.key === 'ArrowRight') go(i + 1)
      if (e.key === 'ArrowLeft') go(i - 1)
    }}>
      <div className="screen">
        <PixelScene scene={step.scene} playing={playing} startKey={`${i}-${run}`} label={step.say} />
      </div>
      <p className="say" aria-live="polite"><span className="say-n">{i + 1}/{steps.length}</span>{step.say}</p>
      <div className="controls">
        <button className="ibtn" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Étape précédente"><Icon name="prev" /></button>
        <button className="ibtn main" onClick={() => { if (last && !playing) go(0); setPlaying(!playing) }} aria-label={playing ? 'Pause' : 'Lecture'}>
          <Icon name={playing ? 'pause' : 'play'} />
        </button>
        <button className="ibtn" onClick={() => go(i + 1)} disabled={last} aria-label="Étape suivante"><Icon name="next" /></button>
        <button className="ibtn" onClick={() => go(i)} aria-label="Rejouer l'étape"><Icon name="replay" /></button>
        <ol className="dots" aria-label="Étapes">
          {steps.map((_, k) => (
            <li key={k}><button className={k === i ? 'on' : k < i ? 'past' : ''} onClick={() => go(k)} aria-label={`Étape ${k + 1}`} aria-current={k === i ? 'step' : undefined} /></li>
          ))}
        </ol>
      </div>
    </div>
  )
}
