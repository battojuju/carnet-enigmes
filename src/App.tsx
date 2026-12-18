import { useEffect, useRef, useState } from 'react'
import { EXERCISES } from './data/exercises'
import { load, save, streak, level, levelProgress, type Progress } from './lib/progress'
import { Icon, PixText, Cells } from './components/Pix'
import { Today } from './pages/Today'
import { Library } from './pages/Library'
import { ExercisePage } from './pages/Exercise'

const useHash = () => {
  const [h, setH] = useState(location.hash || '#/')
  useEffect(() => {
    const on = () => {
      setH(location.hash || '#/')
      window.scrollTo(0, 0)
      // Move focus to the new page's title so keyboard and screen-reader users land on it.
      requestAnimationFrame(() => document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true }))
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return h
}

export function App() {
  const [p, setP] = useState<Progress>(load)
  const update = (next: Progress) => { setP(next); save(next) }
  const hash = useHash()
  const ex = hash.startsWith('#/e/') ? EXERCISES.find(e => e.id === hash.slice(4)) : undefined
  const page = ex ? 'ex' : hash.startsWith('#/biblio') ? 'lib' : 'today'
  const s = streak(p)
  // Pulse the streak / XP counters when they go up (the reward lands where the number lives).
  const prev = useRef({ s, xp: p.xp })
  const [bump, setBump] = useState({ s: 0, xp: 0 })
  useEffect(() => {
    const up = { s: s > prev.current.s ? Date.now() : 0, xp: p.xp > prev.current.xp ? Date.now() : 0 }
    prev.current = { s, xp: p.xp }
    if (up.s || up.xp) setBump(b => ({ s: up.s || b.s, xp: up.xp || b.xp }))
  }, [s, p.xp])

  return (
    <>
      <header className="top">
        <div className="top-in">
          <a href="#/" className="brand" aria-label="Carnet d'énigmes, accueil">
            <span className="brand-mark" aria-hidden="true" />
            <span>Carnet d'énigmes</span>
          </a>
          <nav aria-label="Navigation principale">
            <a href="#/" aria-current={page === 'today' ? 'page' : undefined}>Aujourd'hui</a>
            <a href="#/biblio" aria-current={page === 'lib' ? 'page' : undefined}>Bibliothèque</a>
          </nav>
          <div className="stats">
            <span className="stat" title="Jours d'affilée" key={`s${bump.s}`} data-bump={bump.s ? '' : undefined}>
              <Icon name="flame" size={18} />
              <PixText text={String(s)} cell={4} />
              <span className="stat-l">{s > 1 ? 'jours' : 'jour'}</span>
            </span>
            <span className="stat" title="Points d'expérience" key={`x${bump.xp}`} data-bump={bump.xp ? '' : undefined}>
              <Icon name="star" size={18} />
              <PixText text={String(p.xp)} cell={4} />
              <span className="stat-l">XP · niv. {level(p.xp)}</span>
              <Cells filled={Math.floor(levelProgress(p.xp) * 5)} total={5} label={`Niveau ${level(p.xp)}, ${Math.round(levelProgress(p.xp) * 100)} % vers le suivant`} />
            </span>
          </div>
        </div>
      </header>
      <main className="wrap">
        {page === 'today' && <Today p={p} update={update} />}
        {page === 'lib' && <Library p={p} />}
        {page === 'ex' && ex && <ExercisePage key={ex.id} ex={ex} p={p} update={update} />}
        {hash.startsWith('#/e/') && !ex && <p className="empty">Cette énigme n'existe pas. <a href="#/biblio">Voir la bibliothèque</a></p>}
      </main>
      <footer className="foot wrap">
        Énoncés issus de sources publiques, cités sur chaque énigme. Progression gardée dans ce navigateur.
      </footer>
    </>
  )
}
