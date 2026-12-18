import { useEffect, useRef, useState } from 'react'
import { EXERCISES } from '../data/exercises'
import { CATS, type Exercise } from '../lib/types'
import { grade, doneOn, extra, counts, dailySet, streak, xpFor, type Progress } from '../lib/progress'
import { matches } from '../lib/answer'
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
const typing = (el: EventTarget | null) => el instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)

export function ExercisePage({ ex, p, update }: { ex: Exercise; p: Progress; update: (p: Progress) => void }) {
  // Frozen at open: a puzzle already done today opens on its result; re-answering is free practice.
  const [doneBefore] = useState(() => doneOn(p, ex.id))
  const [scored, setScored] = useState(() => counts(p, ex.id))
  const [hints, setHints] = useState(0)
  const [reopened, setReopened] = useState(doneBefore)
  const [result, setResult] = useState<null | boolean>(() => (doneBefore ? p.cards[ex.id]?.lastOk ?? p.cards[ex.id].box > 0 : null))
  const [revealed, setRevealed] = useState(doneBefore) // self-graded: answer shown, waiting for verdict
  const [value, setValue] = useState('')
  const [choice, setChoice] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [draft, setDraft] = useState('') // written explanation (explain questions and open questions)
  const [explained, setExplained] = useState(!ex.explain)
  const verdictRef = useRef<HTMLDivElement>(null)
  const justAnswered = useRef(false)
  const cat = CATS[ex.cat]
  const a = ex.answer
  const opts = a.kind === 'choice' ? order(ex.id, a.options.length) : []

  const finish = (ok: boolean) => {
    justAnswered.current = true
    setReopened(false)
    setResult(ok)
    if (scored) update(grade(p, ex.id, ok, ex.level, undefined, hints > 0))
  }

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault()
    if (a.kind === 'number') {
      const ok = matches(value, a.value, a.tol)
      if (ok === null) return setError('Écris un nombre : 0,5 · 2/3 · 66 %.')
      finish(ok)
    } else if (a.kind === 'choice') {
      if (choice === null) return setError('Choisis une réponse.')
      finish(choice === a.correct)
    }
  }

  const practice = () => { setReopened(false); setScored(false); setExplained(!ex.explain); setDraft(''); setResult(null); setRevealed(false); setChoice(null); setValue(''); setHints(0) }

  const showSolution = result !== null || revealed

  // After answering: bring the verdict into view and give it focus (screen readers announce it).
  useEffect(() => {
    if (showSolution && justAnswered.current) {
      verdictRef.current?.focus({ preventScroll: true })
      verdictRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      justAnswered.current = false
    }
  }, [showSolution, result])

  // Keyboard: A–D or 1–4 picks an option while the form is shown.
  useEffect(() => {
    if (showSolution || a.kind !== 'choice' || !explained) return
    const on = (e: KeyboardEvent) => {
      if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      const pos = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k)
      if (pos >= 0 && pos < opts.length) { setChoice(opts[pos]); setError('') }
    }
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [showSolution, a.kind, opts, explained])

  const allIds = EXERCISES.map(e => e.id)
  const todays = dailySet(p, allIds).ids
  const nextDaily = todays.find(id => id !== ex.id && !doneOn(p, id))
  const sessionDone = result !== null && todays.includes(ex.id) && !nextDaily && todays.every(id => doneOn(p, id))
  const nextId = nextDaily ?? extra(p, allIds)

  const verdictText = () => {
    if (reopened)
      return result ? 'Déjà réussie aujourd\'hui.' : 'Déjà tentée aujourd\'hui : elle reviendra demain.'
    if (!scored) return result ? 'Juste ! (entraînement libre, sans points)' : 'Raté. (entraînement libre)'
    if (!result) return 'Pas cette fois. Elle reviendra demain.'
    return hints > 0 ? `Juste, avec indices : +${xpFor(true, ex.level, true)} XP. Elle reviendra bientôt.` : `Bien joué ! +${xpFor(true, ex.level)} XP`
  }

  return (
    <article className={`ex ink-${cat.ink}`}>
      <header className="ex-head">
        <div className="ex-tab"><span>{cat.label}</span><span>n°{num(ex, EXERCISES)}</span></div>
        <h1 tabIndex={-1}>{ex.title}</h1>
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
            <Icon name="bulb" /> Indice {hints + 1}/{ex.hints.length}{scored && hints === 0 && <span className="m"> · réussir avec indice = révision plus tôt</span>}
          </button>
        )}
      </section>

      {!showSolution && !explained && (
        <form className="answer" onSubmit={e => { e.preventDefault(); setExplained(true) }}>
          <label className="field wide">
            <span>Explique, comme en entretien</span>
            <small className="m">2–3 phrases, à l'écrit ou à voix haute. Les choix s'affichent ensuite.</small>
            <textarea rows={4} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Parce que…" />
          </label>
          <div className="row">
            <button className="btn">Voir les choix <Icon name="next" /></button>
            {!draft && <button type="button" className="link" onClick={() => setExplained(true)}>Passer</button>}
          </div>
        </form>
      )}

      {!showSolution && explained && (
        <form className="answer" onSubmit={submit}>
          {a.kind === 'number' && (
            <label className="field">
              <span>Ta réponse</span>
              <input inputMode="decimal" autoComplete="off" value={value} placeholder="ex : 2/3"
                onChange={e => { setValue(e.target.value); setError('') }} aria-invalid={!!error} aria-describedby="err" />
            </label>
          )}
          {a.kind === 'choice' && (
            <fieldset className="choices">
              <legend>Ta réponse <span className="m">(touches A–D)</span></legend>
              {opts.map((k, pos) => (
                <label key={k} className={choice === k ? 'on' : ''}>
                  <input type="radio" name="c" checked={choice === k} onChange={() => { setChoice(k); setError('') }} />
                  <span className="opt-k">{String.fromCharCode(65 + pos)}</span>{a.options[k]}
                </label>
              ))}
            </fieldset>
          )}
          {a.kind === 'self' && (
            <label className="field wide">
              <span>Ta réponse</span>
              <textarea rows={4} value={draft} onChange={e => setDraft(e.target.value)} placeholder="Écris ta réponse, puis compare." />
            </label>
          )}
          {a.kind === 'self'
            ? <button type="button" className="btn" onClick={() => { justAnswered.current = true; setRevealed(true) }}>J'ai ma réponse, montre la solution <Icon name="next" /></button>
            : <button className="btn">Valider <Icon name="check" /></button>}
          <p id="err" className="err" role="alert">{error}</p>
        </form>
      )}

      {showSolution && (
        <section className="solution" aria-labelledby="sol-h">
          {result !== null
            ? <div ref={verdictRef} tabIndex={-1} role="status" className={`verdict ${result ? 'ok' : 'ko'}`}>
                <Icon name={result ? 'check' : 'cross'} size={20} />
                <strong>{verdictText()}</strong>
                {result && scored && !reopened && <XpGain n={xpFor(true, ex.level, hints > 0)} />}
                {reopened && <button className="btn ghost small" onClick={practice}>Refaire pour m'entraîner</button>}
              </div>
            : <div ref={verdictRef} tabIndex={-1} className="verdict wait">
                <span>Compare avec ta réponse :</span>
                <button className="btn ok" onClick={() => finish(true)}><Icon name="check" /> J'avais bon</button>
                <button className="btn ko" onClick={() => finish(false)}><Icon name="cross" /> Raté</button>
              </div>}

          {/* What you answered vs. what was expected, so a miss can be diagnosed */}
          {a.kind === 'choice' && choice !== null && (
            <ul className="choices locked" aria-label="Correction">
              {opts.map((k, pos) => (
                <li key={k} className={k === a.correct ? 'right' : k === choice ? 'wrong' : ''}>
                  <span className="opt-k">{String.fromCharCode(65 + pos)}</span>{a.options[k]}
                  {k === a.correct && <span className="mark"><Icon name="check" /> bonne réponse</span>}
                  {k === choice && k !== a.correct && <span className="mark"><Icon name="cross" /> ton choix</span>}
                </li>
              ))}
            </ul>
          )}
          {draft && (
            <blockquote className="mine"><span className="m">Ton explication</span>{draft}</blockquote>
          )}
          {a.kind === 'number' && value && (
            <p className="compare">Ta réponse : <b>{value}</b> · Attendu : <b>{ex.solution}</b></p>
          )}

          <h2 id="sol-h" className="sol-line"><span>Réponse</span>{ex.solution}</h2>
          <Player steps={ex.steps} ink={cat.ink} />
          <div className="method">
            <span className="method-k">Méthode</span>
            <strong>{ex.method.name}</strong>
            <p>{ex.method.tip}</p>
          </div>

          {sessionDone && (
            <div className="closure" role="status">
              <Icon name="flame" size={28} />
              <div>
                <strong>{todays.length}/{todays.length} : séance du jour terminée.</strong>
                <p>Série : {streak(p)} jour{streak(p) > 1 ? 's' : ''}. Reviens demain.</p>
              </div>
            </div>
          )}

          {result !== null && (
            <nav className="next">
              {sessionDone
                ? <>
                    {nextId && <a className="btn ghost" href={`#/e/${nextId}`}>Encore une <Icon name="next" /></a>}
                    <a className="btn" href="#/">Retour à aujourd'hui</a>
                  </>
                : <>
                    <a className="btn ghost" href="#/">Retour à aujourd'hui</a>
                    {nextId && <a className="btn" href={`#/e/${nextId}`}>{nextDaily ? 'Énigme suivante' : 'Encore une'} <Icon name="next" /></a>}
                  </>}
            </nav>
          )}
        </section>
      )}
    </article>
  )
}

/** Gained XP drawn as cells that fill one after another (5 XP per cell). */
function XpGain({ n }: { n: number }) {
  return (
    <span className="xpgain" aria-hidden="true">
      {Array.from({ length: Math.round(n / 5) }, (_, i) => <i key={i} style={{ animationDelay: `${120 + i * 90}ms` }} />)}
    </span>
  )
}
