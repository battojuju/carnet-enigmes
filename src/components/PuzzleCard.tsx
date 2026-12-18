import { CATS, type Exercise } from '../lib/types'
import { Cells, Icon } from './Pix'
import { PixelScene } from './PixelScene'

export const num = (ex: Exercise, all: Exercise[]) => String(all.indexOf(ex) + 1).padStart(3, '0')

export function PuzzleCard({ ex, n, done, ok, primary }: { ex: Exercise; n: string; done: boolean; ok?: boolean; primary?: boolean }) {
  const cat = CATS[ex.cat]
  return (
    <a href={`#/e/${ex.id}`} className={`card ink-${cat.ink}${done ? ' done' : ''}`}>
      <div className="card-tab">
        <span>{cat.label}</span>
        <span className="card-n">n°{n}</span>
      </div>
      <div className="card-art" aria-hidden="true"><PixelScene scene={ex.steps[0].scene} still label="" /></div>
      <div className="card-body">
        <h3>{ex.title}</h3>
        <p className="card-co">{ex.companies.join(' · ')}</p>
      </div>
      <div className="card-foot">
        <Cells filled={ex.level} total={3} label={`Difficulté ${ex.level} sur 3`} />
        {done
          ? <span className={`badge ${ok ? 'ok' : 'ko'}`}><Icon name={ok ? 'check' : 'cross'} /> {ok ? 'Réussi' : 'À revoir'}</span>
          : <span className={`go${primary ? ' primary' : ''}`}>{primary ? 'Commencer' : 'Ouvrir'} <Icon name="next" /></span>}
      </div>
    </a>
  )
}
