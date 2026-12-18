import { useState } from 'react'
import { EXERCISES } from '../data/exercises'
import { CATS, type Cat } from '../lib/types'
import { INTERVALS, today, type Progress } from '../lib/progress'
import { Cells } from '../components/Pix'
import { num } from '../components/PuzzleCard'

const COMPANIES = [...new Set(EXERCISES.flatMap(e => e.companies))].sort((a, b) => (a === 'Classique' ? 1 : b === 'Classique' ? -1 : a.localeCompare(b)))

export function Library({ p }: { p: Progress }) {
  const [cat, setCat] = useState<Cat | 'all' | 'due'>('all')
  const [lvl, setLvl] = useState(0)
  const [co, setCo] = useState('')
  const [q, setQ] = useState('')

  const list = EXERCISES.filter(e =>
    (cat === 'all' || e.cat === cat || (cat === 'due' && !!p.cards[e.id] && p.cards[e.id].due <= today())) && (!lvl || e.level === lvl) && (!co || e.companies.includes(co)) &&
    (!q || (e.title + e.method.name).toLowerCase().includes(q.toLowerCase())))

  return (
    <section aria-labelledby="lib-h">
      <div className="page-head">
        <div>
          <h1 id="lib-h" tabIndex={-1}>Bibliothèque</h1>
          <p className="sub">{EXERCISES.length} énigmes · {Object.keys(p.cards).length} déjà tentées</p>
        </div>
      </div>

      <div className="filters" role="group" aria-label="Filtres">
        <div className="seg" role="radiogroup" aria-label="Catégorie">
          {(['all', 'proba', 'stats', 'ml', 'due'] as const).map(c => (
            <button key={c} role="radio" aria-checked={cat === c} className={`${cat === c ? 'on' : ''} ${c === 'proba' || c === 'stats' || c === 'ml' ? `ink-${CATS[c].ink}` : ''}`} onClick={() => setCat(c)}>
              {c === 'all' ? 'Tout' : c === 'due' ? 'À revoir' : CATS[c].label}
            </button>
          ))}
        </div>
        <label className="sel"><span>Niveau</span>
          <select value={lvl} onChange={e => setLvl(Number(e.target.value))}>
            <option value={0}>Tous</option><option value={1}>Facile</option><option value={2}>Moyen</option><option value={3}>Dur</option>
          </select>
        </label>
        <label className="sel"><span>Entreprise</span>
          <select value={co} onChange={e => setCo(e.target.value)}>
            <option value="">Toutes</option>
            {COMPANIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="sel grow"><span>Chercher</span>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Monty, Bayes, attention…" />
        </label>
      </div>

      {list.length === 0
        ? <p className="empty">Aucune énigme avec ces filtres. <button className="link" onClick={() => { setCat('all'); setLvl(0); setCo(''); setQ('') }}>Tout effacer</button></p>
        : <table className="lib">
            <thead><tr><th>n°</th><th>Énigme</th><th className="hide-s">Méthode</th><th className="hide-s">Entreprises</th><th>Niveau</th><th>Mémoire</th></tr></thead>
            <tbody>
              {list.map(e => {
                const c = p.cards[e.id]
                return (
                  <tr key={e.id} className={`ink-${CATS[e.cat].ink}`}>
                    <td className="n"><span className="tag">{num(e, EXERCISES)}</span></td>
                    <td><a href={`#/e/${e.id}`}>{e.title}</a></td>
                    <td className="hide-s m">{c ? e.method.name : <span className="hidden-m" aria-label="Méthode cachée tant que l'énigme n'est pas tentée">?</span>}</td>
                    <td className="hide-s m">{e.companies.join(', ')}</td>
                    <td><Cells filled={e.level} total={3} label={`Difficulté ${e.level} sur 3`} /></td>
                    <td>{c
                      ? <Cells filled={c.box + 1} total={INTERVALS.length} ink="g" label={`Boîte ${c.box + 1} sur ${INTERVALS.length}, revient le ${c.due}`} />
                      : <span className="m">nouvelle</span>}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>}
      <p className="legend m">Mémoire : chaque case pleine = un intervalle de révision franchi (1, 3, 7, 21, 60 jours). 5 cases = acquise.</p>
    </section>
  )
}
