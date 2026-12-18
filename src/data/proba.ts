import type { Exercise } from '../lib/types'
import {
  type Scene, type Ink, COLS, ROWS, big, coins, dice, space, doors, tree, bars, curve, balls, crowd, layer, caption,
  coin, prog, count, rng, textW,
} from '../lib/pixel'

// ---------- scenes specific to a few puzzles ----------

/** 2x2 layout of two-child families; `cross` strikes some, `hl` highlights some */
const families = (o: { cross?: number[]; hl?: number[]; dim?: number[] } = {}): Scene => (g, t) => {
  const fams = ['GG', 'GF', 'FG', 'FF']
  const pos = [[11, 3], [26, 3], [11, 14], [26, 14]]
  fams.forEach((f, k) => {
    if (t < k * 0.3) return
    const [x, y] = pos[k]
    const dim = o.dim?.includes(k) || o.cross?.includes(k)
    const ink = (ch: string): Ink => (dim ? 's' : o.hl?.includes(k) ? 'g' : ch === 'G' ? 'b' : 'o')
    coin(g, x, y, f[0], ink(f[0])); coin(g, x + 6, y, f[1], ink(f[1]))
    if (o.cross?.includes(k) && t > 1.4) g.line(x - 1, y + 6, x + 11, y - 1, 'r', prog(t, 1.4, 0.4))
  })
}

/** A stick broken at two points */
const stick = (cuts: [number, number], o: { bad?: boolean; label?: string } = {}): Scene => (g, t) => {
  const L = 4, W = COLS - 8, y = 9
  const a = L + Math.round(cuts[0] * W), b = L + Math.round(cuts[1] * W)
  const p = prog(t, 0, 0.6)
  g.rect(L, y, Math.round(W * p), 3, 'k')
  if (p < 1) return
  const gap = prog(t, 0.8, 0.4) * 2
  const pieces: [number, number, Ink][] = [[L, a, 'o'], [a, b, 'b'], [b, L + W, 'y']]
  const longest = pieces.reduce((m, q) => (q[1] - q[0] > m[1] - m[0] ? q : m))
  pieces.forEach(([s, e, c], i) => g.rect(s + i * gap, y, e - s - 1, 3, o.bad && longest === pieces[i] && t > 1.6 ? 'r' : c))
  g.rect(L + W / 2, y + 5, 1, 3, 'm'); g.text('1/2', L + W / 2 - 5, y + 9, 'm')
  if (o.label && t > 1.8) g.ctext(o.label, 1, o.bad ? 'r' : 'g')
}

/** Random walk between 0 and 100, starting at 30 */
const walk: Scene = (g, t) => {
  const L = 4, R = COLS - 5, y = 14
  g.rect(L, y, R - L + 1, 1, 'k')
  g.rect(L, y - 2, 1, 5, 'r'); g.rect(R, y - 2, 1, 5, 'g')
  g.text('0', L - 1, y + 4, 'r'); g.text('100', R - 9, y + 4, 'g')
  const r = rng(7)
  let x = 30
  const steps = Math.floor(t * 20)
  for (let i = 0; i < steps && x > 0 && x < 100; i++) x += r() < 0.5 ? -1 : 1
  const px = L + Math.round((x / 100) * (R - L))
  g.rect(px - 1, y - 4, 3, 3, 'o')
  g.text(String(x), Math.min(COLS - textW(String(x)), Math.max(0, px - Math.floor(textW(String(x)) / 2))), y - 10, 'o')
}

/** Triangle with 3 ants; if `run`, they all walk clockwise */
const ants = (run: boolean): Scene => (g, t) => {
  const P = [[24, 2], [40, 21], [8, 21]] as const
  for (let i = 0; i < 3; i++) g.line(P[i][0], P[i][1], P[(i + 1) % 3][0], P[(i + 1) % 3][1], 'k')
  const u = run ? (t * 0.35) % 1 : 0
  for (let i = 0; i < 3; i++) {
    const [ax, ay] = P[i], [bx, by] = P[(i + 1) % 3]
    g.rect(ax + (bx - ax) * u - 1, ay + (by - ay) * u - 1, 3, 3, 'o')
  }
}

/** Points in a disk; mode decides how they're drawn */
const disk = (mode: 'naive' | 'sqrt' | 'reject'): Scene => (g, t) => {
  const cx = 24, cy = 13, R = 11
  for (let a = 0; a < 360; a += 3) g.cell(cx + Math.round(R * Math.cos((a * Math.PI) / 180)), cy + Math.round(R * Math.sin((a * Math.PI) / 180)), 'k')
  if (mode === 'reject') g.frame(cx - R - 1, cy - R - 1, 2 * R + 3, 2 * R + 3, 'm')
  const r = rng(mode === 'reject' ? 11 : 3)
  const n = count(t, 140, 0.02)
  for (let i = 0; i < n; i++) {
    if (mode === 'reject') {
      const x = (r() * 2 - 1) * (R + 1), y = (r() * 2 - 1) * (R + 1)
      g.cell(cx + x, cy + y, x * x + y * y < R * R ? 'b' : 'r')
    } else {
      const u = r(), th = r() * 2 * Math.PI
      const rr = (mode === 'naive' ? u : Math.sqrt(u)) * (R - 1)
      g.cell(cx + rr * Math.cos(th), cy + rr * Math.sin(th), mode === 'naive' ? 'o' : 'b')
    }
  }
}

/** Rings: same width, outer one has more room */
const rings: Scene = (g, t) => {
  const cx = 24, cy = 13
  const ring = (r0: number, c: Ink) => {
    for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) {
      const d = Math.hypot(x, y)
      if (d >= r0 && d < r0 + 2) g.cell(cx + x, cy + y, c)
    }
  }
  ring(2, 'o')
  if (t > 0.8) ring(9, 'b')
}

/** 1000 people as a 40x25 block: 1 sick (red), ~10 false positives (orange) */
const thousand = (stage: 0 | 1 | 2): Scene => (g, t) => {
  const x0 = 4, y0 = 1
  const r = rng(5)
  const fp = new Set<number>()
  while (fp.size < 10) fp.add(Math.floor(r() * 1000))
  fp.delete(517)
  const shown = Math.min(1000, Math.floor(t * 900))
  for (let k = 0; k < shown; k++) {
    const sick = k === 517
    let c: Ink = 's'
    if (sick) c = 'r'
    else if (stage >= 1 && fp.has(k)) c = 'o'
    else if (stage === 2) c = 's'
    g.cell(x0 + (k % 40), y0 + Math.floor(k / 40), c)
  }
  if (stage === 2 && t > 1.2) {
    // pull the positives out to the right
    g.cell(45, 3, 'r'); for (let i = 0; i < 10; i++) g.cell(45 + (i % 2), 5 + Math.floor(i / 2), 'o')
  }
}

/** Building with floors; egg jumps */
const building = (jumps: number[]): Scene => (g, t) => {
  const x = 20, w = 9, top = 1, bot = 25
  g.frame(x, top, w, bot - top + 1, 'k')
  for (let f = 0; f < 100; f += 10) g.rect(x + 1, bot - 1 - Math.round((f / 100) * (bot - top - 2)), w - 2, 1, 's')
  const n = count(t, jumps.length, 0.6)
  jumps.slice(0, n).forEach((f, i) => {
    const y = bot - 1 - Math.round((f / 100) * (bot - top - 2))
    g.rect(x + w + 1, y, 3, 1, i === n - 1 ? 'o' : 'm')
    if (i === n - 1) g.text(String(f), x + w + 5, y - 2, 'o')
  })
}

// ---------- exercises ----------

export const PROBA: Exercise[] = [
  {
    id: 'monty-hall',
    title: 'Monty Hall',
    cat: 'proba', level: 1,
    companies: ['Thumbtack'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/coding-questions/estimate-two-conditional-win-probabilities-by-simulation' },
    prompt: '3 portes : une voiture, deux chèvres. Tu choisis une porte. L\'animateur, qui sait tout, ouvre une autre porte : une chèvre. Tu gardes ou tu changes ?',
    en: 'Monty Hall: you pick a door, the host (who knows) opens another door with a goat. Should you switch? What is P(win) if you switch?',
    hints: ['Ton premier choix avait quelle chance d\'être bon ?', 'L\'animateur n\'ouvre jamais la voiture.', 'Pense à 100 portes.'],
    answer: { kind: 'choice', options: ['Garder sa porte', 'Changer de porte', 'Peu importe, c\'est 50/50'], correct: 1 },
    solution: 'Changer : on gagne 2 fois sur 3.',
    method: { name: 'Info cachée de l\'hôte', tip: 'Demande-toi ce que l\'action de l\'autre t\'apprend (ou non).' },
    steps: [
      { say: 'Tu choisis la porte 1. Elle a 1 chance sur 3.', scene: doors(['closed', 'closed', 'closed'], { pick: 0 }) },
      { say: 'L\'animateur ouvre une porte avec une chèvre. Il sait où est la voiture.', scene: doors(['closed', 'closed', 'goat'], { pick: 0 }) },
      {
        say: 'Ta porte garde 1/3. Les 2/3 restants passent tous sur l\'autre porte fermée.',
        scene: layer(doors(['closed', 'closed', 'goat'], { pick: 0 }), (g, t) => {
          if (t < 0.8) return
          g.text('1/3', 6, 19, 'k')
          g.rect(21, 18, 20, 1, 'o'); g.text('2/3', 26, 20, 'o')
        }),
      },
      { say: 'Si ta porte cache une chèvre (2 fois sur 3), la voiture est derrière l\'autre porte : changer gagne.', scene: doors(['goat', 'car', 'goat'], { pick: 0, arrowTo: 1 }) },
      { say: 'Ton 1er choix est bon 1 fois sur 3, faux 2 fois sur 3. Quand il est faux, changer gagne.', scene: tree([{ label: '1/3', leaf: 'BON', c: 'm' }, { label: '2/3', leaf: 'FAUX', c: 'g' }]) },
      { say: 'Avec 100 portes : ta porte vaut 1 %, l\'autre fermée vaut 99 %. Change !', scene: space(10, 10, (i, j) => (i + j === 0 ? 'o' : 'b'), { size: 1, caption: '1 VS 99' }) },
    ],
  },
  {
    id: 'two-child-boy',
    title: 'Deux enfants, au moins un garçon',
    cat: 'proba', level: 1,
    companies: ['Google', 'Netflix', 'Reddit'],
    source: { label: 'Prepfully', url: 'https://prepfully.com/answers/probability-boys' },
    prompt: 'Une famille a 2 enfants. On sait qu\'au moins un est un garçon. Quelle est la proba que les deux soient des garçons ?',
    en: 'A family has two children. At least one is a boy. What is the probability that both are boys?',
    hints: ['Écris toutes les familles possibles.', 'GF et FG sont deux cas différents.', 'Raye ce qui contredit l\'info.'],
    answer: { kind: 'number', value: 1 / 3 },
    solution: '1/3',
    method: { name: 'Lister l\'univers', tip: 'Écris tous les cas égaux, raye ceux exclus, compte.' },
    steps: [
      { say: 'G = garçon, F = fille. Familles de 2 enfants : 4 cas, chacun 1 chance sur 4.', scene: families() },
      { say: '« Au moins un garçon » : on raye FF.', scene: families({ cross: [3] }) },
      { say: 'Il reste 3 cas égaux. Un seul est GG.', scene: families({ dim: [3], hl: [0] }) },
      { say: 'Réponse : 1 sur 3. (Si on dit « l\'aîné est un garçon », c\'est 1/2.)', scene: big(['1/3'], 'o', 3) },
    ],
  },
  {
    id: 'die-until-six',
    title: 'Lancer jusqu\'au 6',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/how-would-you-compute-the-expected-number-of-trials-until-the-first-success' },
    prompt: 'Tu lances un dé jusqu\'à obtenir un 6. Combien de lancers en moyenne ?',
    en: 'How many rolls of a fair die do you need on average to get the first 6?',
    hints: ['Chaque lancer : 1 chance sur 6.', 'Si un événement a proba p, on attend…', '…en moyenne 1/p essais.'],
    answer: { kind: 'number', value: 6 },
    solution: '6 lancers',
    method: { name: 'Loi géométrique : 1/p', tip: 'Attendre un succès de proba p prend 1/p essais en moyenne.' },
    steps: [
      { say: 'Chaque lancer a 1 chance sur 6 de faire 6.', scene: dice([3, 1, 5, 2, 6], { hl: [4] }) },
      { say: 'La proba que le 1er 6 arrive au lancer k baisse doucement.', scene: bars(Array.from({ length: 14 }, (_, k) => (5 / 6) ** k / 6), { labels: Array.from({ length: 14 }, (_, k) => (k % 3 === 0 ? String(k + 1) : '')), c: 'o' }) },
      { say: 'Règle : proba p par essai, donc 1/p essais en moyenne.', scene: big(['E=1/P']) },
      { say: 'Ici p = 1/6 : 6 lancers en moyenne.', scene: big(['6'], 'o', 4) },
    ],
  },
  {
    id: 'flips-until-hh',
    title: 'Deux faces de suite',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'Chip Huyen, ML Interviews (Q22)', url: 'https://huyenchip.com/ml-interviews-book/contents/5.2.1.2-questions.html' },
    prompt: 'Tu lances une pièce équilibrée jusqu\'à obtenir 2 faces (F) de suite. Combien de lancers en moyenne ?',
    en: 'What is the expected number of fair-coin flips until you get two heads in a row (HH)?',
    hints: ['Crée des états : « rien » et « un F juste avant ».', 'Une équation par état.', 'Un P te renvoie au départ.'],
    answer: { kind: 'number', value: 6 },
    solution: '6 lancers',
    method: { name: 'Conditionner sur le 1er coup', tip: 'Écris des états, une équation par état, puis résous.' },
    steps: [
      { say: 'On lance jusqu\'à FF. Ici il a fallu 5 lancers.', scene: coins('PFPFF', { hl: [3, 4] }) },
      { say: 'État A = départ. Un lancer, puis F (vers B) ou P (on reste en A).', scene: tree([{ label: '1/2', leaf: 'B', c: 'b' }, { label: '1/2', leaf: 'A', c: 'm' }], { root: 'A' }) },
      { say: 'État B = un F juste avant. F : fini. P : retour en A.', scene: tree([{ label: '1/2', leaf: 'FINI', c: 'g' }, { label: '1/2', leaf: 'A', c: 'r' }], { root: 'B' }) },
      { say: 'Deux équations : A = 1 + A/2 + B/2 et B = 1 + A/2. On résout : A = 6.', scene: big(['A=1+A/2+B/2', 'B=1+A/2', 'A=6'], 'k', 1) },
      { say: 'Réponse : 6. Bonus : pour FP c\'est 4, car un raté ne te renvoie pas au départ.', scene: big(['FF:6', 'FP:4'], 'o', 2) },
    ],
  },
  {
    id: 'coupon-collector-die',
    title: 'Voir les 6 faces',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'TradingInterview', url: 'https://www.tradinginterview.com/interview-questions/all-faces/' },
    prompt: 'Tu lances un dé jusqu\'à avoir vu les 6 faces au moins une fois. Combien de lancers en moyenne ?',
    en: 'Expected number of rolls of a fair die until every face has appeared at least once (coupon collector)?',
    hints: ['Découpe en 6 étapes : 1re face nouvelle, 2e…', 'Avec k faces vues, une nouvelle arrive avec proba (6−k)/6.', 'Chaque étape est géométrique : 1/p.'],
    answer: { kind: 'number', value: 14.7, tol: 0.1 },
    solution: '6 × (1 + 1/2 + … + 1/6) = 14,7',
    method: { name: 'Découper en étapes', tip: 'Coupe en phases, chaque phase est une attente 1/p, additionne.' },
    steps: [
      { say: 'On lance jusqu\'à voir les 6 faces. Les doublons font perdre du temps.', scene: dice([4, 4, 2, 6, 1, 4, 3, 2, 5], { hl: [1, 5, 7], every: 0.3 }) },
      { say: '1re face : 1 lancer. Puis 5 faces sur 6 sont nouvelles : 6/5 lancers. Puis 6/4…', scene: bars([1, 6 / 5, 6 / 4, 6 / 3, 6 / 2, 6], { labels: ['1', '2', '3', '4', '5', '6'], c: 'o' }) },
      { say: 'La dernière face est la plus longue : 6 lancers à elle seule.', scene: bars([1, 6 / 5, 6 / 4, 6 / 3, 6 / 2, 6], { labels: ['1', '2', '3', '4', '5', '6'], hl: [5], c: 'm' }) },
      { say: 'Total : 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 ≈ 14,7 lancers.', scene: big(['14.7'], 'o', 3) },
    ],
  },
  {
    id: 'birthday-problem',
    title: 'Le paradoxe des anniversaires',
    cat: 'proba', level: 1,
    companies: ['Virtu'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/birthday-collisions-and-the-closest-pair-of-birthdays' },
    prompt: 'Combien de personnes faut-il dans une pièce pour avoir plus d\'une chance sur deux que deux aient le même anniversaire ?',
    en: 'How many people do you need in a room for the probability of a shared birthday to exceed 50%?',
    hints: ['Calcule plutôt « tous différents ».', 'Le 2e évite le 1er : 364/365…', 'Compte les paires, pas les personnes.'],
    answer: { kind: 'number', value: 23, tol: 0.5 },
    solution: '23 personnes',
    method: { name: 'Passer par le complémentaire', tip: '« Au moins un » ? Calcule « aucun », puis fais 1 moins.' },
    steps: [
      { say: '23 personnes, mais 253 paires possibles (23 × 22 / 2). Beaucoup de chances de collision.', scene: crowd(23, { cols: 12, caption: '253 PAIRES' }) },
      { say: 'Plus simple : proba que tous soient différents = 365/365 × 364/365 × 363/365 …', scene: big(['365', '364', '363 ...'], 'k', 1) },
      {
        say: 'Cette proba chute vite. À 23 personnes, elle passe sous 50 %.',
        scene: curve([
          { f: x => { let p = 1; for (let k = 0; k < Math.round(x * 60); k++) p *= 1 - k / 365; return p }, c: 'b' },
          { f: () => 0.5, c: 's' },
        ], { dots: [[23 / 60, 0.493, 'o']], caption: 'TOUS DIFF', xlabel: '60' }),
      },
      { say: 'Donc avec 23 personnes, un anniversaire commun a 50,7 % de chances.', scene: big(['23'], 'o', 4) },
    ],
  },
  {
    id: 'broken-stick-triangle',
    title: 'Bâton cassé en triangle',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'Towards Data Science', url: 'https://towardsdatascience.com/classic-interview-question-1-broken-sticks-triangles-and-probability-98b0b1974fd8' },
    prompt: 'On casse un bâton en 2 points choisis au hasard. Quelle est la proba que les 3 morceaux forment un triangle ?',
    en: 'Break a stick at two uniformly random points. What is the probability the three pieces form a triangle?',
    hints: ['Triangle possible si aucun morceau ne dépasse 1/2.', 'Deux coupures = un point dans un carré.', 'Dessine la zone qui marche.'],
    answer: { kind: 'number', value: 0.25 },
    solution: '1/4',
    method: { name: 'Proba = aire', tip: 'Deux tirages uniformes = un point dans un carré. Mesure la zone qui marche.' },
    steps: [
      { say: 'On casse le bâton en 2 points au hasard : 3 morceaux.', scene: stick([0.3, 0.65]) },
      { say: 'Règle du triangle : aucun morceau ne doit dépasser la moitié.', scene: stick([0.15, 0.3], { bad: true, label: 'TROP LONG' }) },
      {
        say: 'Chaque case = un couple de coupures. Vert = triangle possible.',
        scene: space(12, 12, (i, j) => {
          const a = Math.min((i + 0.5) / 12, (j + 0.5) / 12), b = Math.max((i + 0.5) / 12, (j + 0.5) / 12)
          return a < 0.5 && b - a < 0.5 && b > 0.5 ? 'g' : 'm'
        }, { size: 1, every: 0.015 }),
      },
      { say: 'La zone verte fait 1/4 du carré. Réponse : 1/4.', scene: big(['1/4'], 'o', 4) },
    ],
  },
  {
    id: 'fair-coin-from-biased',
    title: 'Pièce juste avec une pièce truquée',
    cat: 'proba', level: 2,
    companies: ['Anthropic'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/implement-a-fair-coin-using-only-a-coin-of-unknown-bias' },
    prompt: 'Ta pièce est truquée, tu ne sais pas comment. Comment simuler un tirage parfaitement 50/50 ?',
    en: 'You have a coin with unknown bias p. How do you simulate a fair coin flip?',
    hints: ['Lance la pièce deux fois.', 'FP et PF ont-ils la même proba ?', 'Et si les deux lancers sont pareils ?'],
    answer: {
      kind: 'choice',
      options: ['Lancer 2 fois : FP → Face, PF → Pile, sinon on relance', 'Lancer 2 fois : FF → Face, sinon Pile', 'Lancer 3 fois et prendre la majorité', 'Impossible sans connaître p'],
      correct: 0,
    },
    solution: 'Lancer par paires : FP = Face, PF = Pile, FF ou PP = on relance.',
    method: { name: 'Symétrie', tip: 'Trouve deux issues qui ont forcément la même proba.' },
    steps: [
      { say: 'La pièce est truquée : Face sort plus souvent. On ne sait pas combien.', scene: coins('FFFPFFFP') },
      { say: 'Lance par paires. FP et PF ont la même proba : p × (1−p).', scene: big(['FP=PF'], 'o', 2) },
      { say: 'Paire identique ? On jette et on relance.', scene: big(['FF RELANCE', 'PP RELANCE', 'FP > FACE', 'PF > PILE'], 'k', 1) },
      { say: 'Ça marche quel que soit p. C\'est l\'astuce de von Neumann.', scene: coins('FPPFFFFP', { hl: [0, 1, 2, 3, 6, 7], cols: 8 }) },
    ],
  },
  {
    id: 'rand5-to-rand7',
    title: 'rand7() avec rand5()',
    cat: 'proba', level: 3,
    companies: ['Google', 'Amazon'],
    source: { label: 'Glassdoor', url: 'https://www.glassdoor.co.in/Interview/Make-a-perfect-Random7-function-to-produce-numbers-from-1-to-7-using-Random5-function-which-is-perfect-QTN_319184.htm' },
    prompt: 'Tu as rand5() qui donne 1 à 5 uniformément. Comment fabriquer rand7() parfaitement uniforme ?',
    en: 'Given rand5() returning a uniform integer in 1..5, implement rand7() returning a uniform integer in 1..7.',
    hints: ['Deux appels donnent 25 cas égaux.', '25 n\'est pas un multiple de 7…', '…mais 21 l\'est.'],
    answer: {
      kind: 'choice',
      options: ['2 appels → 25 cas ; garder 21, faire modulo 7, rejeter les 4 autres', '(rand5() + rand5()) modulo 7', 'rand5() × 7 / 5, arrondi', 'rand5() + rand5() % 3'],
      correct: 0,
    },
    solution: '2 appels → 25 cases égales, on garde les 21 premières (3 × 7), on relance sinon.',
    method: { name: 'Échantillonnage par rejet', tip: 'Fabrique un univers plus grand, garde un multiple, rejette le reste.' },
    steps: [
      { say: 'Deux appels de rand5() = une case d\'une grille 5×5. 25 cases, toutes égales.', scene: space(5, 5, () => 'b', { labels: true }) },
      { say: 'On numérote les cases de 1 à 7, trois fois de suite : 21 cases.', scene: space(5, 5, (i, j) => (j * 5 + i < 21 ? (['o', 'b', 'y', 'g', 'r', 'k', 'm'] as Ink[])[(j * 5 + i) % 7] : 's'), { labels: true }) },
      { say: 'Les 4 dernières cases ? On les rejette et on relance. Chaque chiffre garde 3 cases sur 21.', scene: space(5, 5, (i, j) => (j * 5 + i < 21 ? (['o', 'b', 'y', 'g', 'r', 'k', 'm'] as Ink[])[(j * 5 + i) % 7] : 'r'), { labels: true }) },
      { say: 'On accepte 21 fois sur 25 : environ 2,4 appels à rand5() en moyenne.', scene: big(['21/25'], 'o', 2) },
    ],
  },
  {
    id: 'gamblers-ruin',
    title: 'La ruine du joueur',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/coin-flip-probability' },
    prompt: 'Tu as 30 €. Tu paries 1 € à pile ou face (jeu équitable) jusqu\'à avoir 0 € ou 100 €. Proba de finir à 100 € ?',
    en: 'Start with $30, bet $1 on fair coin flips until you reach $0 or $100. What is the probability of reaching $100?',
    hints: ['Le jeu est équitable.', 'Ton gain moyen reste le même à chaque pari.', 'Moyenne à la fin = moyenne au départ.'],
    answer: { kind: 'number', value: 0.3 },
    solution: '30/100 = 0,3',
    method: { name: 'Jeu équitable (martingale)', tip: 'Si chaque pari est équitable, la moyenne de la fin = le départ.' },
    steps: [
      { say: 'Tu pars de 30 €. Tu montes ou descends de 1 € à chaque lancer.', scene: walk, dur: 7 },
      { say: 'Jeu équitable : en moyenne, ton argent ne bouge pas. Même à la fin.', scene: big(['E = 30']) },
      { say: 'À la fin : 100 € avec proba p, 0 € sinon. Donc 100 × p = 30.', scene: big(['100P = 30'], 'k', 1) },
      { say: 'p = 0,3. Règle : départ divisé par cible.', scene: big(['0.3'], 'o', 3) },
    ],
  },
  {
    id: 'ants-on-triangle',
    title: 'Fourmis sur un triangle',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'techinterview.org', url: 'https://www.techinterview.org/post/521392835/ants-on-a-triangle' },
    prompt: '3 fourmis aux coins d\'un triangle partent chacune vers un coin voisin, au hasard. Proba qu\'aucune ne se croise ?',
    en: 'Three ants sit at the corners of a triangle and each picks a random direction along an edge. Probability that none collide?',
    hints: ['Chaque fourmi a 2 choix.', 'Combien de cas au total ?', 'Quand n\'y a-t-il aucun choc ?'],
    answer: { kind: 'number', value: 0.25 },
    solution: '2/8 = 1/4',
    method: { name: 'Compter les cas favorables', tip: 'Total des cas, cas qui marchent, divise.' },
    steps: [
      { say: '3 fourmis, chacune choisit gauche ou droite.', scene: ants(false) },
      { say: '2 × 2 × 2 = 8 combinaisons, toutes égales.', scene: big(['2X2X2=8'], 'k', 1) },
      { say: 'Aucun choc seulement si toutes tournent dans le même sens : 2 cas.', scene: ants(true), dur: 6 },
      { say: '2 cas sur 8 : 1/4.', scene: big(['1/4'], 'o', 4) },
    ],
  },
  {
    id: 'expected-max-two-dice',
    title: 'Le max de deux dés',
    cat: 'proba', level: 2,
    companies: ['SIG'],
    source: { label: 'PracHub (variante SIG)', url: 'https://prachub.com/interview-questions/calculate-the-expected-payoff-from-two-dice-with-a-doubles-penalty' },
    prompt: 'Tu lances deux dés et gardes le plus grand. Quelle est sa valeur moyenne ?',
    en: 'Roll two fair dice. What is the expected value of the maximum?',
    hints: ['Dessine la grille 6×6.', 'Combien de cases ont max = 6 ? max = 1 ?', 'Max = k : 2k − 1 cases.'],
    answer: { kind: 'number', value: 161 / 36, tol: 0.02 },
    solution: '161/36 ≈ 4,47',
    method: { name: 'Grille des cas', tip: 'Deux dés ? Dessine la grille 6×6 et lis la réponse dedans.' },
    steps: [
      { say: 'Grille 6×6 : chaque case = un lancer des deux dés. Couleur = le max.', scene: space(6, 6, (i, j) => (['m', 'y', 'g', 'b', 'r', 'o'] as Ink[])[Math.max(i, j)], { labels: true }) },
      { say: 'Max = 4 : un « L » de 7 cases. En général : 2k − 1 cases.', scene: space(6, 6, (i, j) => (Math.max(i, j) === 3 ? 'b' : null), { labels: true }) },
      { say: 'Donc P(max = k) = (2k − 1)/36 : 1, 3, 5, 7, 9, 11.', scene: bars([1, 3, 5, 7, 9, 11], { labels: ['1', '2', '3', '4', '5', '6'], c: 'o' }) },
      { say: 'Moyenne : (1×1 + 2×3 + 3×5 + 4×7 + 5×9 + 6×11)/36 = 161/36 ≈ 4,47.', scene: big(['161/36', '=4.47'], 'o', 2) },
    ],
  },
  {
    id: 'bayes-double-headed-coin',
    title: 'La pièce à deux faces',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'kojino/120-DS-Interview-Questions', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/probability.md' },
    prompt: 'Un sac : une pièce normale et une pièce avec Face des deux côtés. Tu en prends une, tu la lances : Face. Proba que ce soit la pièce truquée ?',
    en: 'A bag has one fair coin and one double-headed coin. You pick one at random, flip it, and get heads. P(it is the double-headed coin)?',
    hints: ['Compte les faces, pas les pièces.', 'Il y a 4 côtés en tout.', 'Combien de côtés « Face » ?'],
    answer: { kind: 'number', value: 2 / 3 },
    solution: '2/3',
    method: { name: 'Bayes = compter les cas', tip: 'Liste les issues égales, garde celles compatibles avec ce que tu vois.' },
    steps: [
      {
        say: 'Pièce normale : F et P. Pièce truquée : F et F. 4 côtés, tous aussi probables.',
        scene: (g, t) => {
          const xs: [number, string, Ink][] = [[5, 'F', 'y'], [11, 'P', 'y'], [30, 'F', 'o'], [36, 'F', 'o']]
          xs.forEach(([x, f, c], i) => { if (t > i * 0.3) coin(g, x, 8, f, c) })
          if (t > 1.4) { g.text('JUSTE', 1, 16, 'm'); g.text('DOUBLE', 24, 16, 'o') }
        },
      },
      { say: 'Tu vois Face : on garde les 3 côtés Face.', scene: coins('FPFF', { cols: 4, hl: [0, 2, 3] }) },
      { say: 'Sur ces 3 côtés Face, 2 viennent de la pièce truquée.', scene: coins('FFF', { hl: [1, 2] }) },
      { say: 'Réponse : 2/3.', scene: big(['2/3'], 'o', 4) },
    ],
  },
  {
    id: 'bayes-disease-test',
    title: 'Le test positif',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'Chip Huyen, ML Interviews (Q14)', url: 'https://huyenchip.com/ml-interviews-book/contents/5.2.1.2-questions.html' },
    prompt: 'Une maladie touche 1 personne sur 1 000. Le test se trompe 1 fois sur 100 (dans les deux sens). Tu es positif. Proba d\'être malade ?',
    en: 'A disease affects 1 in 1,000 people. The test is 99% accurate (1% false positives and false negatives). You test positive. What is P(sick)?',
    hints: ['Imagine 1 000 personnes.', 'Combien de malades ? Combien de faux positifs ?', 'Tu es l\'un des positifs.'],
    answer: { kind: 'number', value: 0.0902, tol: 0.01 },
    solution: '≈ 9 % (1 vrai positif pour ~10 faux)',
    method: { name: 'Penser en effectifs', tip: 'Remplace les % par 1 000 personnes et compte.' },
    steps: [
      { say: '1 000 personnes. Une seule est malade (en rouge).', scene: thousand(0) },
      { say: 'Le test se trompe 1 fois sur 100 : ~10 personnes saines sont positives.', scene: thousand(1) },
      { say: 'Positifs : 1 vrai + 10 faux. Tu es l\'un des 11.', scene: thousand(2) },
      { say: 'P(malade) ≈ 1/11 ≈ 9 %. Une maladie rare reste rare, même après un test.', scene: big(['1/11', '~9%'], 'o', 2) },
    ],
  },
  {
    id: 'reservoir-sampling',
    title: 'Tirer au hasard dans un flux',
    cat: 'proba', level: 2,
    companies: ['Amazon', 'LinkedIn', 'Meta'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/implement-reservoir-sampling-analyze-time-and-space-complexity' },
    prompt: 'Des éléments arrivent un par un, tu ne sais pas combien. Avec une mémoire de 1 élément, comment en garder un uniformément au hasard ?',
    en: 'Sample one item uniformly at random from a stream of unknown length using O(1) memory (reservoir sampling).',
    hints: ['Le 1er élément est gardé à coup sûr.', 'Le 2e doit avoir 1 chance sur 2.', 'Le i-ème : 1 chance sur i.'],
    answer: {
      kind: 'choice',
      options: ['Prendre le i-ème avec proba 1/i, sinon garder l\'ancien', 'Prendre chaque élément avec proba 1/2', 'Garder le dernier élément', 'Prendre le i-ème avec proba i/(i+1)'],
      correct: 0,
    },
    solution: 'Au i-ème élément, le garder avec proba 1/i.',
    method: { name: 'Invariant de récurrence', tip: 'Vérifie que la règle garde tout le monde à égalité à chaque étape.' },
    steps: [
      { say: 'Les éléments arrivent un par un. On ne connaît pas la fin.', scene: balls(Array.from({ length: 12 }, (_, i) => (i === 5 ? 'o' : 'b')), { every: 0.3 }) },
      { say: 'Règle : au i-ème élément, on le prend avec proba 1/i.', scene: big(['1  1/2  1/3'], 'k', 1) },
      { say: 'Le 1er survit si ni le 2e ni le 3e ne le remplacent : 1 × 1/2 × 2/3 = 1/3.', scene: big(['1X1/2X2/3', '= 1/3'], 'k', 1) },
      { say: 'Chaque élément finit avec la même proba 1/n. Pour k éléments : proba k/i.', scene: bars([1, 1, 1, 1, 1, 1, 1, 1], { labels: ['1', '2', '3', '4', '5', '6', '7', '8'], caption: 'TOUS 1/N', c: 'g' }) },
    ],
  },
  {
    id: 'sample-uniform-circle',
    title: 'Un point au hasard dans un disque',
    cat: 'proba', level: 2,
    companies: ['LinkedIn', 'Waymo'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/sample-uniformly-from-a-circle-s-area' },
    prompt: 'Comment tirer un point uniformément dans un disque de rayon R ? (angle θ uniforme, et le rayon r ?)',
    en: 'Generate a uniformly random point inside a circle of radius R. Why is a uniform radius wrong?',
    hints: ['Si r est uniforme, où sont les points ?', 'Un anneau loin du centre a plus de place.', 'P(rayon ≤ r) doit valoir (r/R)².'],
    answer: { kind: 'choice', options: ['θ uniforme, r = R·√U', 'θ uniforme, r = R·U', 'x et y uniformes dans [−R, R], sans rien rejeter', 'θ uniforme, r = R·U²'], correct: 0 },
    solution: 'r = R·√U (ou tirer dans le carré et rejeter hors du disque).',
    method: { name: 'Inverser la CDF', tip: 'Écris P(X ≤ x), égale-la à U, résous pour x.' },
    steps: [
      { say: 'Avec r uniforme, les points s\'entassent au centre. Raté.', scene: disk('naive') },
      { say: 'Pourquoi ? Un anneau loin du centre est bien plus grand. Il mérite plus de points.', scene: rings },
      { say: 'Il faut P(rayon ≤ r) = (r/R)². Donc r = R·√U. Uniforme !', scene: disk('sqrt') },
      { say: 'Autre option : tirer dans le carré, jeter ce qui sort (on garde 78,5 %).', scene: disk('reject') },
    ],
  },
  {
    id: 'egg-drop-2-100',
    title: '2 œufs, 100 étages',
    cat: 'proba', level: 3,
    companies: ['Google'],
    source: { label: 'Glassdoor', url: 'https://www.glassdoor.co.uk/Interview/You-have-two-eggs-and-a-100-story-building-These-eggs-are-identical-and-possibly-much-harder-than-normal-eggs-Your-goal-i-QTN_113102.htm' },
    prompt: 'Tu as 2 œufs et un immeuble de 100 étages. Trouve l\'étage le plus haut où l\'œuf ne casse pas. Combien de lâchers au pire, au minimum ?',
    en: 'Two eggs, 100 floors. Find the highest safe floor. What is the minimum number of drops needed in the worst case?',
    hints: ['Avec 1 œuf, il faut monter étage par étage.', 'Le 1er œuf fait des sauts.', 'Réduis le saut de 1 à chaque fois.'],
    answer: { kind: 'number', value: 14, tol: 0 },
    solution: '14 lâchers',
    method: { name: 'Équilibrer le pire cas', tip: 'Chaque choix doit laisser le même nombre d\'essais au pire.' },
    steps: [
      { say: 'Le 1er œuf fait des sauts. Quand il casse, le 2e monte 1 par 1 dans le trou.', scene: building([10, 20, 30, 40]) },
      { say: 'Sauts fixes de 10 : jusqu\'à 10 + 9 = 19 lâchers. Mal équilibré.', scene: big(['10+9=19'], 'r', 1) },
      { say: 'Mieux : sauts de 14, puis 13, puis 12… Chaque saut coûte 1 essai de plus.', scene: building([14, 27, 39, 50, 60, 69, 77, 84, 90, 95, 99]), dur: 8 },
      { say: '14 + 13 + … + 1 = 105 ≥ 100. Donc 14 lâchers au pire.', scene: big(['14'], 'o', 4) },
    ],
  },
  {
    id: 'horses-25',
    title: '25 chevaux, 5 par course',
    cat: 'proba', level: 3,
    companies: ['Google'],
    source: { label: 'Glassdoor', url: 'https://www.glassdoor.co.uk/Interview/Google-Interview-E9079-RVW1453555.htm' },
    prompt: '25 chevaux, 5 par course, pas de chrono. Combien de courses au minimum pour trouver les 3 plus rapides ?',
    en: '25 horses, a track that fits 5, no stopwatch. What is the minimum number of races to find the top 3?',
    hints: ['Commence par 5 courses de groupe.', 'Fais courir les 5 gagnants.', 'Qui peut encore être 2e ou 3e ?'],
    answer: { kind: 'number', value: 7, tol: 0 },
    solution: '7 courses',
    method: { name: 'Éliminer par dominance', tip: 'Raye tous ceux qui ont déjà 3 plus rapides qu\'eux.' },
    steps: [
      { say: '5 courses : chaque ligne est un groupe, classé de gauche à droite.', scene: space(5, 5, () => 'b') },
      { say: '6e course : les 5 gagnants. On trie les lignes. Le 1er en haut à gauche est le champion.', scene: space(5, 5, (i, j) => (i === 0 && j === 0 ? 'g' : i === 0 ? 'o' : 'b')) },
      { say: 'Seuls 5 chevaux peuvent encore être 2e ou 3e. Tous les autres ont déjà 3 plus rapides devant.', scene: space(5, 5, (i, j) => (i === 0 && j === 0 ? 'g' : i + j <= 2 ? 'o' : 'm')) },
      { say: '7e course avec ces 5 : les 2 premiers sont n°2 et n°3. Total : 7.', scene: big(['5+1+1=7'], 'o', 1) },
    ],
  },
]
