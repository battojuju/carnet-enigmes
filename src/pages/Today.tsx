import { useEffect } from 'react'
import { EXERCISES } from '../data/exercises'
import { dailySet, doneOn, extra, type Progress } from '../lib/progress'
import { PuzzleCard, num } from '../components/PuzzleCard'
import { Cells, Icon } from '../components/Pix'

const ids = EXERCISES.map(e => e.id)
const MIN_PER = 5

export function Today({ p, update }: { p: Progress; update: (p: Progress) => void }) {
  const { p: next, ids: todays } = dailySet(p, ids)
  useEffect(() => { if (next !== p) update(next) }, [next, p, update])

  const list = todays.map(id => EXERCISES.find(e => e.id === id)!).filter(Boolean)
  const done = list.filter(e => doneOn(p, e.id)).length
  const firstOpen = list.find(e => !doneOn(p, e.id))
  const bonus = done === list.length ? extra(p, ids) : undefined
  const bonusEx = EXERCISES.find(e => e.id === bonus)
  const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  const reviews = next.daily?.reviews ?? 0

  return (
    <section aria-labelledby="today-h">
      <div className="page-head">
        <div>
          <h1 id="today-h" tabIndex={-1}>Aujourd'hui</h1>
          <p className="sub">{date} · {reviews ? `${reviews} à revoir, ${list.length - reviews} nouvelle${list.length - reviews > 1 ? 's' : ''}` : `${list.length} nouvelles énigmes`}</p>
        </div>
        <div className="budget">
          <Cells filled={done * MIN_PER} total={list.length * MIN_PER} ink="o" label={`${done} sur ${list.length} faites`} />
          <span>{done}/{list.length} · ≈ {list.length * MIN_PER} min</span>
        </div>
      </div>

      {done === list.length && (
        <div className="finish">
          <Icon name="flame" size={28} />
          <div>
            <h2>Fini pour aujourd'hui.</h2>
            <p>Reviens demain pour garder ta série. Les énigmes ratées reviendront.</p>
          </div>
          {bonusEx && <a className="btn" href={`#/e/${bonusEx.id}`}>Encore une <Icon name="next" /></a>}
        </div>
      )}

      <div className="grid3">
        {list.map(ex => (
          <PuzzleCard key={ex.id} ex={ex} n={num(ex, EXERCISES)} done={doneOn(p, ex.id)} ok={(p.cards[ex.id]?.box ?? 0) > 0} primary={ex === firstOpen} />
        ))}
      </div>

      <Methods p={p} />
    </section>
  )
}

// The methods you've met so far: the real thing to learn. Unmet ones stay hidden (no spoilers).
function Methods({ p }: { p: Progress }) {
  const names = [...new Set(EXERCISES.map(e => e.method.name))]
  const met = [...new Set(EXERCISES.filter(e => p.cards[e.id]).map(e => e.method.name))]
  return (
    <section className="methods" aria-labelledby="m-h">
      <h2 id="m-h">Ta boîte à méthodes <span className="sub">{met.length}/{names.length}</span></h2>
      {met.length
        ? <ul>{met.map(n => <li key={n}>{n}</li>)}<li className="todo">+{names.length - met.length} à découvrir</li></ul>
        : <p className="sub">Chaque énigme t'apprend une méthode réutilisable. Elles s'ajoutent ici.</p>}
    </section>
  )
}
