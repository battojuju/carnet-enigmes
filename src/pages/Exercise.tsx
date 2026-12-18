import { useState } from 'react'
import { EXERCISES } from '../data/exercises'
import { CATS, type Exercise } from '../lib/types'
import { grade, doneOn, extra, type Progress } from '../lib/progress'
import { parseNum, isClose } from '../lib/answer'
import { Player } from '../components/Player'
import { Cells, Icon } from '../components/Pix'
import { num } from '../components/PuzzleCard'
import { rng } from '../lib/pixel'

// Stable per-exercise shuffle so the right option isn't always in the same slot.
const order = (id: string, n: number) => {
  let h = 7
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 2147483646
  const r = rng(h + 1), a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
  return a
}

export function ExercisePage({ ex, p, update }: { ex: Exercise; p: Progress; update: (p: Progress) => void }) {
  const [hints, setHints] = useState(0)
  const [result, setResult] = useState<null | boolean>(null)
  const [revealed, setRevealed] = useState(false) // self-graded: answer shown, waiting for verdict
  const [value, setValue] = useState('')
  const [choice, setChoice] = useState<number | null>(null)
  const [error, setError] = useState('')
  const cat = CATS[ex.cat]

  const finish = (ok: boolean) => {
    setResult(ok)
    update(grade(p, ex.id, ok, ex.level))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const a = ex.answer
    if (a.kind === 'number') {
      const v = parseNum(value)
      if (v === null) return setError('Écris un nombre : 0.5, 2/3 ou 66%.')
      finish(isClose(v, a.value, a.tol))
    } else if (a.kind === 'choice') {
      if (choice === null) return setError('Choisis une réponse.')
      finish(choice === a.correct)
    }
  }

  // Next: the next daily exercise not done today, else one extra.
  const todays = p.daily?.ids ?? []
  const nextId = todays.find(id => id !== ex.id && !doneOn(p, id)) ?? extra(p, EXERCISES.map(e => e.id))
  const showSolution = result !== null || revealed

  return (
    <article className={`ex ink-${cat.ink}`}>
      <header className="ex-head">
        <div className="ex-tab"><span>{cat.label}</span><span>n°{num(ex, EXERCISES)}</span></div>
        <h1>{ex.title}</h1>
        <div className="ex-meta">
          <Cells filled={ex.level} total={3} label={`Difficulté ${ex.level} sur 3`} />
          <span>{ex.companies.join(' · ')}</span>
          <a href={ex.source.url} target="_blank" rel="noreferrer"><Icon name="link" /> {ex.source.label}</a>
        </div>
      </header>

      <section className="prompt">
        <p className="q">{ex.prompt}</p>
        <details className="en">
          <summary>Version entretien (EN)</summary>
          <p lang="en">{ex.en}</p>
        </details>
      </section>

      <section className="hints" aria-label="Indices">
        {ex.hints.slice(0, hints).map((h, k) => (
          <p key={k} className="hint"><Icon name="bulb" /> {h}</p>
        ))}
        {hints < ex.hints.length && !showSolution && (
          <button className="btn ghost" onClick={() => setHints(hints + 1)}>
            <Icon name="bulb" /> Indice {hints + 1}/{ex.hints.length}
          </button>
        )}
      </section>

      {!showSolution && (
        <form className="answer" onSubmit={submit}>
          {ex.answer.kind === 'number' && (
            <label className="field">
              <span>Ta réponse</span>
              <input inputMode="decimal" autoComplete="off" value={value} placeholder="ex : 2/3"
                onChange={e => { setValue(e.target.value); setError('') }} aria-invalid={!!error} aria-describedby="err" />
            </label>
          )}
          {ex.answer.kind === 'choice' && (
            <fieldset className="choices">
              <legend>Ta réponse</legend>
              {order(ex.id, ex.answer.options.length).map((k, pos) => (
                <label key={k} className={choice === k ? 'on' : ''}>
                  <input type="radio" name="c" checked={choice === k} onChange={() => { setChoice(k); setError('') }} />
                  <span className="opt-k">{String.fromCharCode(65 + pos)}</span>{(ex.answer as { options: string[] }).options[k]}
                </label>
              ))}
            </fieldset>
          )}
          {ex.answer.kind === 'self'
            ? <button type="button" className="btn" onClick={() => setRevealed(true)}>J'ai ma réponse, montre la solution <Icon name="next" /></button>
            : <button className="btn">Valider <Icon name="check" /></button>}
          <p id="err" className="err" role="alert">{error}</p>
        </form>
      )}

      {showSolution && (
        <section className="solution" aria-labelledby="sol-h">
          {result !== null
            ? <div className={`verdict ${result ? 'ok' : 'ko'}`}>
                <Icon name={result ? 'check' : 'cross'} size={20} />
                <strong>{result ? `Bien joué ! +${10 * ex.level} XP` : 'Pas cette fois. Elle reviendra demain.'}</strong>
              </div>
            : <div className="verdict wait">
                <span>Compare avec ta réponse :</span>
                <button className="btn ok" onClick={() => finish(true)}><Icon name="check" /> J'avais bon</button>
                <button className="btn ko" onClick={() => finish(false)}><Icon name="cross" /> Raté</button>
              </div>}

          <h2 id="sol-h" className="sol-line"><span>Réponse</span>{ex.solution}</h2>
          <Player steps={ex.steps} ink={cat.ink} />
          <div className="method">
            <span className="method-k">Méthode</span>
            <strong>{ex.method.name}</strong>
            <p>{ex.method.tip}</p>
          </div>

          {result !== null && (
            <nav className="next">
              <a className="btn ghost" href="#/">Retour à aujourd'hui</a>
              {nextId && <a className="btn" href={`#/e/${nextId}`}>Énigme suivante <Icon name="next" /></a>}
            </nav>
          )}
        </section>
      )}
    </article>
  )
}
