import type { Exercise } from '../lib/types'
import {
  type Scene, type Ink, COLS, big, bars, curve, balls, dice, tree, prog, count, rng, textW, person,
} from '../lib/pixel'

// ---------- scenes specific to this file ----------

/** Unit segment [0,1] with points above it; optional coloured pieces and labels below */
const seg = (pts: number[], o: { pieces?: boolean; only?: number; marks?: [number, string, Ink?][] } = {}): Scene => (g, t) => {
  const L = 4, W = 40, y = 11
  const X = (u: number) => L + Math.round(u * W)
  g.rect(L, y, Math.round((W + 1) * prog(t, 0, 0.5)), 1, 'k')
  if (t < 0.5) return
  g.rect(L, y - 1, 1, 3, 'k'); g.rect(X(1), y - 1, 1, 3, 'k')
  g.text('0', L - 1, y + 3, 'm'); g.text('1', X(1) - 1, y + 3, 'm')
  const s = [0, ...[...pts].sort((a, b) => a - b), 1]
  const cs: Ink[] = ['o', 'b', 'g']
  if (o.pieces) for (let i = 0; i < s.length - 1; i++) {
    if (t > 1 + i * 0.3) g.rect(X(s[i]) + 1, y - 1, Math.max(0, X(s[i + 1]) - X(s[i]) - 1), 3, o.only === undefined || o.only === i ? cs[i] : 's')
  }
  pts.forEach((u, i) => { if (t > 0.6 + i * 0.25) g.rect(X(u) - 1, y - 5, 3, 3, 'k') })
  if (t > 1.8) for (const [u, txt, c] of o.marks ?? []) {
    const w = textW(txt)
    g.text(txt, Math.max(0, Math.min(COLS - w, X(u) - Math.floor(w / 2))), y + 9, c ?? 'o')
  }
}

/** Unit square filled pixel by pixel: f(u, v) gives the colour (u right, v up); short captions on the right */
const sq = (f: (u: number, v: number) => Ink | null, cap: string[] = []): Scene => (g, t) => {
  const N = 22, x0 = 3, y0 = 2
  g.frame(x0 - 1, y0 - 1, N + 2, N + 2, 'k')
  const rows = Math.min(N, Math.floor(t * 30))
  for (let j = 0; j < rows; j++) for (let i = 0; i < N; i++) {
    const c = f((i + 0.5) / N, 1 - (j + 0.5) / N)
    if (c) g.cell(x0 + i, y0 + j, c)
  }
  if (rows === N) cap.forEach((s, k) => g.text(s, 29, 6 + k * 7, 'k'))
}

/** Tokens written one by one; the last one is the EOS token */
const tokens = (n: number): Scene => (g, t) => {
  const k = count(t, n, 0.15)
  for (let i = 0; i < k; i++) g.rect(5 + (i % 10) * 4, 3 + Math.floor(i / 10) * 4, 3, 2, i === n - 1 ? 'r' : 'b')
  if (k === n) g.ctext('EOS', 20, 'r')
}

/** Two-state weather chain: S (sun) and P (rain); `flux` highlights the two crossing arrows */
const weather = (flux = false): Scene => (g, t) => {
  const box = (x: number, c: Ink, s: string) => { g.rect(x, 8, 12, 12, c); g.frame(x, 8, 12, 12, 'k'); g.text(s, x + 3, 9, 'k', 2) }
  box(6, 'y', 'S'); box(30, 'b', 'P')
  if (t < 0.5) return
  // self-loops above each box
  for (const [x, p] of [[6, '0.9'], [30, '0.5']] as const) {
    g.rect(x + 3, 5, 6, 1, 'm'); g.rect(x + 3, 6, 1, 2, 'm'); g.rect(x + 8, 6, 1, 2, 'm')
    g.text(p, x, 0, 'm')
  }
  if (t < 1) return
  const c: Ink = flux ? 'o' : 'k'
  g.line(19, 11, 28, 11, c); g.cell(27, 10, c); g.cell(27, 12, c)
  g.line(19, 16, 28, 16, c); g.cell(20, 15, c); g.cell(20, 17, c)
  g.ctext('0.1', 4, c, 1, 24)
  g.ctext('0.5', 21, c, 1, 24)
}

/** Four 15-minute panels of night sky; `stars` lists panels with a shooting star; `cap` replaces the '15' labels */
const sky = (stars: number[], cap?: string): Scene => (g, t) => {
  for (let i = 0; i < 4; i++) {
    if (t < i * 0.3) return
    const x = 3 + i * 11
    g.rect(x, 3, 10, 14, 'b'); g.frame(x, 3, 10, 14, 'k')
    if (stars.includes(i) && t > 1.4) { g.line(x + 2, 6, x + 6, 10, 'w'); g.rect(x + 6, 10, 2, 2, 'y') }
    if (!cap) g.ctext('15', 19, 'k', 1, x + 5)
  }
  if (cap && t > 1.2) g.ctext(cap, 20, 'o')
}

/** 10 hash slots, 10 objects dropped one by one; `empty` marks the empty slots in red */
const BIN_OF = [2, 5, 5, 0, 7, 2, 9, 3, 1, 0]
const bins = (empty = false): Scene => (g, t) => {
  const x0 = 5, base = 19
  const h = new Array(10).fill(0)
  const n = count(t, 10, 0.25)
  for (let i = 0; i < n; i++) { const b = BIN_OF[i]; g.rect(x0 + b * 4, base - 3 - h[b] * 3, 3, 2, 'b'); h[b]++ }
  for (let b = 0; b < 10; b++) g.rect(x0 + b * 4, base, 3, 1, empty && n === 10 && !h[b] ? 'r' : 'k')
  if (empty && n === 10) g.ctext('3 VIDES', 22, 'r')
}

/** Timeline of 42 minutes; buses at `times`, you arrive at `you`; the gap you land in is yellow, your wait orange */
const buses = (times: number[], you: number): Scene => (g, t) => {
  const X = (m: number) => 3 + m, y = 14
  g.rect(X(0), y, 43, 1, 'k')
  const n = count(t, times.length, 0.2)
  times.slice(0, n).forEach(m => { g.rect(X(m) - 1, y - 4, 3, 3, 'b'); g.cell(X(m), y - 1, 'b') })
  if (n < times.length) return
  const next = times.find(m => m > you) ?? 42, prev = [...times].reverse().find(m => m <= you) ?? 0
  if (t > 1.6) g.rect(X(prev), y + 1, next - prev + 1, 1, 'y')
  person(g, X(you) - 1, y + 3, 'o')
  if (t > 2.2) g.rect(X(you), y, next - you + 1, 1, 'o')
}

/** Drunk man near a cliff edge (void on the left); `walk` animates a random walk with P(toward) = 1/3 */
const cliff = (walk: boolean): Scene => (g, t) => {
  const edge = 12, X = (k: number) => edge + 4 * k - 1
  g.rect(edge, 17, COLS - edge, 1, 'k'); g.rect(edge, 18, 1, 9, 'm')
  for (let k = 1; k < 9; k++) g.cell(edge + 4 * k, 18, 'm')
  let k = 1
  if (walk) {
    const r = rng(105); r(); r()
    const steps = Math.floor(t / 0.45)
    for (let i = 0; i < steps && k > 0; i++) k += r() < 1 / 3 ? -1 : 1
  }
  if (k === 0) { person(g, 4, 21, 'r'); return }
  person(g, X(k), 13, 'k')
  if (!walk && t > 0.8) { g.text('<1/3', 0, 5, 'r'); g.text('2/3>', 17, 5, 'g') }
}

/** Uniform draws stacked on a gauge until the total passes 1 */
const gauge = (vals: number[]): Scene => (g, t) => {
  const L = 4, W = 32, y = 8
  const X = (u: number) => L + Math.round(u * W)
  g.rect(L, y + 6, W + 1, 1, 'k'); g.text('0', L - 1, y + 8, 'm')
  g.rect(X(1), y - 2, 1, 9, 'r'); g.text('1', X(1) - 1, y + 8, 'r')
  const cs: Ink[] = ['b', 'y', 'o', 'g']
  const n = count(t, vals.length, 0.6)
  let s = 0
  for (let i = 0; i < n; i++) { g.rect(X(s), y, X(s + vals[i]) - X(s), 5, cs[i]); s += vals[i] }
  if (n === vals.length && t > n * 0.6 + 0.3) g.ctext(`N=${n}`, 20, 'k')
}

/** Buffon: lines 9 cells apart, needles of 3/4 spacing; crossing ones in orange */
const needles: Scene = (g, t) => {
  const lines = [3, 12, 21], len = 6.75
  for (const y of lines) g.rect(0, y, COLS, 1, 'm')
  const r = rng(13); r(); r()
  const n = count(t, 16, 0.15)
  for (let i = 0; i < n; i++) {
    const cx = 5 + r() * 38, cy = 3 + r() * 18, a = r() * Math.PI
    const dx = (len / 2) * Math.cos(a), dy = (len / 2) * Math.sin(a)
    const hit = lines.some(y => (cy - dy - y) * (cy + dy - y) <= 0)
    g.line(cx - dx, cy - dy, cx + dx, cy + dy, hit ? 'o' : 'b')
  }
}

/** Candidates as bars: grey before the cut (just looking), green = the one we pick */
const SCORES = [5, 8, 2, 7, 3, 12, 6, 10, 1, 11, 4, 9]
const cands = (cut: number, pick: number): Scene => (g, t) => {
  const n = count(t, SCORES.length, 0.2)
  for (let i = 0; i < n; i++) {
    const h = Math.round(SCORES[i] * 1.5), x = 1 + i * 4
    g.rect(x, 22 - h, 3, h, i === pick && t > 3 ? 'g' : i < cut ? 'm' : 'b')
  }
  g.rect(0, 22, COLS, 1, 'k')
  if (cut > 0 && n === SCORES.length) { for (let y = 2; y < 22; y += 2) g.cell(cut * 4, y, 'o') }
}

const RECORDS = [4, 2, 7, 5, 9, 1, 3, 11, 6, 8, 12, 10]
const isRecord = (i: number) => RECORDS.slice(0, i).every(v => v < RECORDS[i])

// ---------- exercises ----------

export const PROBA3: Exercise[] = [
  {
    id: 'expected-max-two-uniforms',
    title: 'Le max de deux uniformes',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'PracHub (question DS)', url: 'https://prachub.com/interview-questions/what-is-a-uniform-distribution' },
    prompt: 'Tu tires deux nombres au hasard, uniformément entre 0 et 1. Quelle est la valeur moyenne du plus grand ?',
    en: 'X and Y are independent U(0,1). What is E[max(X, Y)]? Generalize to the max of n uniforms.',
    hints: ['Les 2 points coupent [0,1] en 3 morceaux.', 'Les 3 morceaux jouent des rôles symétriques.', 'Max = 1 − le dernier morceau.'],
    answer: { kind: 'number', value: 2 / 3 },
    solution: '2/3 (et le min vaut 1/3 ; pour n nombres, le max vaut n/(n+1))',
    method: { name: 'Symétrie', tip: 'Des morceaux interchangeables ont la même moyenne : divise le total.' },
    steps: [
      { say: 'Deux nombres au hasard entre 0 et 1. On garde le plus grand.', scene: seg([0.3, 0.8], { marks: [[0.8, 'MAX']] }) },
      { say: 'Les 2 points coupent le segment en 3 morceaux.', scene: seg([0.3, 0.8], { pieces: true }) },
      { say: 'Aucun morceau n\'est spécial : chacun vaut 1/3 en moyenne.', scene: seg([1 / 3, 2 / 3], { pieces: true, marks: [[1 / 6, '1/3', 'o'], [1 / 2, '1/3', 'b'], [5 / 6, '1/3', 'g']] }) },
      { say: 'Le max = 1 − dernier morceau = 2/3. Le min = 1/3. Avec n nombres : n/(n+1).', scene: seg([1 / 3, 2 / 3], { marks: [[1 / 3, 'MIN', 'b'], [2 / 3, 'MAX', 'o']] }) },
    ],
  },
  {
    id: 'llm-eos-length',
    title: 'Quand le LLM s\'arrête',
    cat: 'proba', level: 1,
    companies: ['OpenAI'],
    source: { label: '1point3acres (thème rapporté, énoncé reconstruit)', url: 'https://www.1point3acres.com/interview/thread/1163912' },
    prompt: 'Un LLM génère token par token. À chaque token, il produit EOS (fin) avec une proba de 2 %, indépendamment. Longueur moyenne de la réponse ?',
    en: 'An LLM emits the end-of-sequence token with probability p = 0.02 at each step, independently. What is the expected length of a generation (in tokens, EOS included)?',
    hints: ['Chaque token est un essai : EOS ou pas.', 'C\'est comme attendre un 6 au dé.', 'Attente moyenne : 1/p.'],
    answer: { kind: 'number', value: 50 },
    solution: '1/p = 1/0,02 = 50 tokens',
    method: { name: 'Loi géométrique : 1/p', tip: 'Attendre un succès de proba p prend 1/p essais en moyenne.' },
    steps: [
      { say: 'Le modèle écrit un token à la fois. Chaque token a 2 % de chance d\'être EOS.', scene: tokens(23) },
      { say: 'La proba de s\'arrêter au token k baisse doucement : 0,98 puissance (k−1), fois 0,02.', scene: bars(Array.from({ length: 20 }, (_, k) => 0.98 ** (k * 5)), { c: 'o' }) },
      { say: 'Proba p par essai : 1/p essais en moyenne. Ici 1/0,02 = 50 tokens.', scene: big(['1/P=50'], 'o', 2) },
    ],
  },
  {
    id: 'markov-weather-stationary',
    title: 'Soleil ou pluie, à long terme',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'Wikipedia (chaîne de Markov météo)', url: 'https://en.wikipedia.org/wiki/Examples_of_Markov_chains' },
    prompt: 'Après un jour de soleil : 90 % de soleil le lendemain. Après un jour de pluie : 50 % de soleil. À long terme, quelle part des jours est ensoleillée ?',
    en: 'Weather Markov chain: P(sunny→sunny) = 0.9, P(rainy→sunny) = 0.5. What is the long-run fraction of sunny days (stationary distribution)?',
    hints: ['À long terme, les proportions ne bougent plus.', 'Flux soleil→pluie = flux pluie→soleil.', '0,1 × S = 0,5 × P.'],
    answer: { kind: 'number', value: 5 / 6 },
    solution: '5/6 ≈ 83 % des jours',
    method: { name: 'Équilibre des flux', tip: 'Au régime stable, ce qui sort d\'un état = ce qui y entre.' },
    steps: [
      { say: 'S = soleil, P = pluie. Soleil reste soleil 90 %. Pluie redevient soleil 50 %.', scene: weather() },
      { say: 'Jour après jour, la météo saute d\'un état à l\'autre.', scene: balls(['y', 'y', 'y', 'y', 'b', 'y', 'y', 'y', 'y', 'y', 'b', 'b', 'y', 'y', 'y', 'y', 'y', 'y', 'b', 'y', 'y', 'y', 'y', 'y'], { cols: 12, every: 0.1 }) },
      { say: 'À long terme, les flux s\'équilibrent : 0,1 × S = 0,5 × P.', scene: weather(true) },
      { say: 'Donc S = 5 × P. Soleil : 5 jours sur 6, soit 83 %.', scene: bars([5, 1], { labels: ['S', 'P'], hl: [0], caption: '5/6' }) },
    ],
  },
  {
    id: 'shooting-star-hour',
    title: 'Une étoile filante en une heure',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'kojino/120-DS-Interview-Questions (Q2)', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/probability.md' },
    prompt: 'En 15 minutes, tu as 20 % de chance de voir une étoile filante. Quelle est la proba d\'en voir au moins une en une heure ?',
    en: 'The probability of seeing at least one shooting star in 15 minutes is 20%. What is the probability of seeing at least one in an hour?',
    hints: ['Ce n\'est pas 4 × 20 %.', 'Calcule plutôt « aucune étoile ».', 'Aucune en 15 min : 0,8.'],
    answer: { kind: 'number', value: 1 - 0.8 ** 4, tol: 0.01 },
    solution: '1 − 0,8⁴ ≈ 0,59',
    method: { name: 'Passer par le complémentaire', tip: '« Au moins un » ? Calcule « aucun », puis fais 1 moins.' },
    steps: [
      { say: 'Une heure = 4 quarts d\'heure. Chacun : 20 % de chance de voir une étoile.', scene: sky([2]) },
      { say: 'Plus simple : aucune étoile. Chaque quart d\'heure vide a une proba 0,8.', scene: sky([], '0.8 CHACUN') },
      { say: 'Aucune étoile en 1 h : 0,8 × 0,8 × 0,8 × 0,8 ≈ 0,41.', scene: big(['0.8^4', '=0.41'], 'k', 2) },
      { say: 'Au moins une : 1 − 0,41 ≈ 59 %. Pas 80 % !', scene: big(['59%'], 'o', 3) },
    ],
  },
  {
    id: 'dice-reroll-once',
    title: 'Un dé, une relance',
    cat: 'proba', level: 2,
    companies: ['SIG'],
    source: { label: 'Glassdoor (rapport candidat)', url: 'https://clear.glassdoor.nl/Interview/Susquehanna-International-Group-Interview-E24446-RVW90271646.htm' },
    prompt: 'Tu lances un dé et gagnes sa valeur en euros. Tu peux relancer une fois, mais tu dois alors garder le 2e lancer. Combien vaut ce jeu en moyenne ?',
    en: 'Roll a die and get paid its face value. You may reroll once, but then must keep the second roll. What is the game worth? How much is the reroll option worth?',
    hints: ['Commence par la fin : que vaut une relance ?', 'Relancer vaut 3,5 en moyenne.', 'Garde ce qui bat 3,5.'],
    answer: { kind: 'number', value: 4.25, tol: 0.01 },
    solution: '4,25 € (garder 4, 5, 6 ; relancer 1, 2, 3). L\'option de relance vaut 0,75 €.',
    method: { name: 'Récurrence arrière', tip: 'Pars du dernier coup, puis compare « garder » à « continuer ».' },
    steps: [
      { say: 'Commence par la fin. Si tu relances, tu gardes le 2e lancer : 3,5 en moyenne.', scene: dice([1, 2, 3, 4, 5, 6], { caption: 'MOY 3.5' }) },
      { say: 'Donc garde tout ce qui bat 3,5 : 4, 5 ou 6. Relance 1, 2 ou 3.', scene: dice([1, 2, 3, 4, 5, 6], { hl: [3, 4, 5], caption: 'GARDE 4 5 6' }) },
      { say: 'Une fois sur 2 tu gardes (5 en moyenne), sinon tu relances (3,5).', scene: tree([{ label: '4-6', leaf: '5', c: 'o' }, { label: '1-3', leaf: '3.5', c: 'b' }]) },
      { say: '½ × 5 + ½ × 3,5 = 4,25 €. L\'option de relance vaut donc 0,75 €.', scene: big(['4.25'], 'o', 2) },
    ],
  },
  {
    id: 'two-friends-meet',
    title: 'Le rendez-vous de 15 minutes',
    cat: 'proba', level: 2,
    companies: ['Agoda'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/compute-probability-two-arrivals-meet-within-15-minutes' },
    prompt: 'Deux amis arrivent chacun à un moment au hasard dans la même heure. Ils se voient si leurs arrivées sont à 15 minutes ou moins d\'écart. Proba qu\'ils se voient ?',
    en: 'Two people arrive independently and uniformly at random within the same hour. They meet if their arrival times differ by at most 15 minutes. What is the probability they meet?',
    hints: ['Deux arrivées = un point dans un carré.', 'Dessine la zone |A − B| ≤ 1/4.', 'Calcule plutôt les deux coins ratés.'],
    answer: { kind: 'number', value: 7 / 16 },
    solution: '1 − (3/4)² = 7/16 ≈ 0,44',
    method: { name: 'Proba = aire', tip: 'Deux tirages uniformes = un point dans un carré. Mesure la zone qui marche.' },
    steps: [
      { say: 'Chaque point du carré = (arrivée de A, arrivée de B). Tous les points sont aussi probables.', scene: sq(() => 's', ['X=A', 'Y=B']) },
      { say: 'Ils se voient si |A − B| ≤ 15 min : une bande autour de la diagonale.', scene: sq((u, v) => (Math.abs(u - v) <= 0.25 ? 'g' : 's')) },
      { say: 'Hors bande : 2 triangles. Ensemble, ils font un carré de côté 3/4 : aire 9/16.', scene: sq((u, v) => (Math.abs(u - v) <= 0.25 ? 'g' : 'r'), ['9/16']) },
      { say: 'Réponse : 1 − 9/16 = 7/16, environ 44 %.', scene: big(['7/16'], 'o', 2) },
    ],
  },
  {
    id: 'distance-two-uniforms',
    title: 'Distance entre deux points au hasard',
    cat: 'proba', level: 2,
    companies: ['Goldman Sachs'],
    source: { label: 'CareerCup (extrait)', url: 'https://careercup.com/question?id=388107' },
    prompt: 'Tu places deux points au hasard, uniformément, sur un segment de longueur 1. Quelle est la distance moyenne entre eux ?',
    en: 'Two points are chosen uniformly at random on a segment of length 1. What is the expected distance between them?',
    hints: ['Ce n\'est pas 1/2.', 'Les 2 points font 3 morceaux.', 'La distance, c\'est le morceau du milieu.'],
    answer: { kind: 'number', value: 1 / 3 },
    solution: '1/3',
    method: { name: 'Symétrie', tip: 'Des morceaux interchangeables ont la même moyenne : divise le total.' },
    steps: [
      { say: 'Deux points au hasard sur [0,1]. On veut leur distance moyenne.', scene: seg([0.2, 0.7], { pieces: true, only: 1 }) },
      { say: 'Les 2 points coupent le segment en 3 morceaux.', scene: seg([0.2, 0.7], { pieces: true }) },
      { say: 'Symétrie : aucun morceau n\'est spécial. Chacun vaut 1/3 en moyenne.', scene: seg([1 / 3, 2 / 3], { pieces: true, marks: [[1 / 6, '1/3', 'o'], [1 / 2, '1/3', 'b'], [5 / 6, '1/3', 'g']] }) },
      { say: 'La distance, c\'est le morceau du milieu : 1/3. Pas 1/2 !', scene: seg([1 / 3, 2 / 3], { pieces: true, only: 1, marks: [[1 / 2, '1/3']] }) },
    ],
  },
  {
    id: 'empty-hash-slots',
    title: 'Cases vides dans une table de hachage',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'kojino/120-DS-Interview-Questions (Q10)', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/probability.md' },
    prompt: 'On range 10 objets dans 10 cases d\'une table de hachage, chacun dans une case au hasard. Combien de cases restent vides en moyenne ?',
    en: 'You hash 10 objects into 10 slots, each slot equally likely and independent. What is the expected number of unused slots?',
    hints: ['Regarde une seule case.', 'Elle reste vide si les 10 objets l\'évitent.', 'Additionne sur les 10 cases.'],
    answer: { kind: 'number', value: 10 * 0.9 ** 10, tol: 0.05 },
    solution: '10 × 0,9¹⁰ ≈ 3,49 (pour n grand : n/e, soit 37 %)',
    method: { name: 'Linéarité de l\'espérance', tip: 'Compte avec des indicatrices : la moyenne d\'une somme = la somme des moyennes.' },
    steps: [
      { say: '10 objets, 10 cases, chacun au hasard. Les collisions laissent des cases vides.', scene: bins() },
      { say: 'Une case reste vide si les 10 objets l\'évitent : 0,9 puissance 10 ≈ 0,35.', scene: big(['0.9^10', '=0.35'], 'k', 2) },
      { say: 'On additionne sur les 10 cases : 10 × 0,35 ≈ 3,5 cases vides en moyenne.', scene: bins(true) },
      { say: 'Pour n grand : n/e cases vides, soit environ 37 %.', scene: big(['N/E', '37%'], 'o', 2) },
    ],
  },
  {
    id: 'bus-wait-poisson',
    title: 'Le bus qui n\'arrive jamais',
    cat: 'proba', level: 2,
    companies: ['Optiver'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/expected-waiting-time-for-a-bus-on-a-10-minute-schedule-and-with-random-delays' },
    prompt: 'Les bus arrivent au hasard (processus de Poisson), en moyenne toutes les 10 minutes. Tu arrives à l\'arrêt à un moment au hasard. Attente moyenne, en minutes ?',
    en: 'Buses arrive as a Poisson process with mean headway 10 minutes. You show up at a random time. What is your expected wait? Why is it not 5 minutes?',
    hints: ['Avec des bus réguliers, ce serait 5.', 'Tu tombes plus souvent dans un grand trou.', 'Poisson n\'a pas de mémoire.'],
    answer: { kind: 'number', value: 10 },
    solution: '10 minutes (pas 5) : sans mémoire, et paradoxe de l\'inspection',
    method: { name: 'Absence de mémoire', tip: 'Avec une loi exponentielle, le temps déjà attendu ne change rien.' },
    steps: [
      { say: 'Bus réguliers toutes les 10 min, tu arrives au hasard : 5 min d\'attente en moyenne.', scene: buses([0, 10, 20, 30, 40], 23) },
      { say: 'Bus au hasard : des trous courts et des trous longs. Tu tombes plus souvent dans un long.', scene: buses([2, 5, 7, 25, 31, 33, 41], 15) },
      { say: 'Poisson n\'a pas de mémoire : où que tu arrives, il reste 10 min en moyenne.', scene: curve([{ f: x => Math.exp(-4 * x), c: 'o' }], { caption: 'ATTENTE', xlabel: 'MIN' }) },
      { say: 'Réponse : 10 min, pas 5. C\'est le paradoxe de l\'inspection.', scene: big(['10'], 'o', 4) },
    ],
  },
  {
    id: 'record-maxima',
    title: 'Combien de records ?',
    cat: 'proba', level: 2,
    companies: ['WorldQuant'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/find-the-expected-number-of-record-maxima' },
    prompt: 'Les nombres 1 à 100 sont révélés un par un, dans un ordre au hasard. Un « record » = plus grand que tous ceux d\'avant (le 1er compte). Combien de records en moyenne ?',
    en: 'A random permutation of 1..100 is revealed left to right. How many times is the running maximum replaced, on average (the first value counts)?',
    hints: ['Une indicatrice par position.', 'Le k-ième est un record s\'il bat les k−1 d\'avant.', 'Proba 1/k, puis additionne.'],
    answer: { kind: 'number', value: 5.187, tol: 0.05 },
    solution: '1 + 1/2 + … + 1/100 ≈ 5,19',
    method: { name: 'Linéarité de l\'espérance', tip: 'Compte avec des indicatrices : la moyenne d\'une somme = la somme des moyennes.' },
    steps: [
      { say: 'Les nombres arrivent dans un ordre au hasard. Orange = nouveau record.', scene: bars(RECORDS, { hl: isRecord, c: 'm', caption: 'RECORDS' }) },
      { say: 'Le k-ième est un record s\'il est le plus grand des k premiers : proba 1/k.', scene: bars(Array.from({ length: 10 }, (_, k) => 1 / (k + 1)), { labels: ['1', '', '', '', '5', '', '', '', '', ''], c: 'o' }) },
      { say: 'On additionne les probas : 1 + 1/2 + 1/3 + … + 1/100.', scene: big(['1+1/2+1/3', '+...+1/100'], 'k', 1) },
      { say: 'Environ ln(100) + 0,58 ≈ 5,19 records seulement, sur 100 nombres.', scene: big(['5.19'], 'o', 2) },
    ],
  },
  {
    id: 'drunk-cliff',
    title: 'L\'ivrogne au bord de la falaise',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'Mosteller, 50 problèmes (n°35)', url: 'https://aezarebski.github.io/misc/fifty-problems/problem-35.html' },
    prompt: 'Un ivrogne est à 1 pas du vide. À chaque pas : vers le vide avec proba 1/3, en arrière avec proba 2/3. Proba qu\'il finisse par tomber ?',
    en: 'A drunk man stands one step from a cliff edge. Each step goes toward the cliff with probability 1/3, away with probability 2/3. What is the probability he eventually falls?',
    hints: ['Appelle p la proba de tomber depuis 1 pas.', 'Depuis 2 pas : revenir à 1, puis tomber.', 'Ça donne p = 1/3 + 2/3 × p².'],
    answer: { kind: 'number', value: 0.5 },
    solution: '1/2',
    method: { name: 'Conditionner sur le 1er coup', tip: 'Écris des états, une équation par état, puis résous.' },
    steps: [
      { say: 'Il est à 1 pas du vide. Vers le vide : 1/3. En arrière : 2/3.', scene: cliff(false) },
      { say: 'Il titube au hasard. Parfois il s\'éloigne… et parfois il revient tomber.', scene: cliff(true), dur: 7 },
      { say: 'p = proba de tomber depuis 1 pas. Depuis 2 pas, il faut faire ce trajet deux fois : p².', scene: tree([{ label: '1/3', leaf: 'TOMBE', c: 'r' }, { label: '2/3', leaf: 'P^2', c: 'b' }], { root: '1' }) },
      { say: 'Donc p = 1/3 + 2/3 × p², soit 2p² − 3p + 1 = 0. Solutions : 1 ou 1/2.', scene: big(['3P=1+2P^2', 'P=1 OU 1/2'], 'k', 1) },
      { say: 'Il recule plus qu\'il n\'avance, donc p < 1. Il tombe 1 fois sur 2.', scene: big(['1/2'], 'o', 4) },
    ],
  },
  {
    id: 'uniform-sum-exceeds-one',
    title: 'Dépasser 1 avec des uniformes',
    cat: 'proba', level: 3,
    companies: ['Classique'],
    source: { label: 'QuantVault', url: 'https://quantvault.org/problem-92-expected-number-of-uniforms-to-exceed-one.html' },
    prompt: 'Tu tires des nombres au hasard entre 0 et 1 et tu les additionnes. Tu t\'arrêtes dès que la somme dépasse 1. Combien de tirages en moyenne ?',
    en: 'Draw i.i.d. U(0,1) variables until their sum exceeds 1. What is the expected number of draws?',
    hints: ['E[N] = somme des P(N > n).', 'P(n tirages restent sous 1) = 1/n!.', '1 + 1 + 1/2 + 1/6 + … ?'],
    answer: { kind: 'number', value: Math.E, tol: 0.01 },
    solution: 'e ≈ 2,718',
    method: { name: 'Sommer les queues', tip: 'Pour un entier positif N : E[N] = somme des P(N > n).' },
    steps: [
      { say: 'On empile des nombres au hasard jusqu\'à dépasser 1. Ici, il en a fallu 3.', scene: gauge([0.45, 0.3, 0.5]) },
      { say: '2 tirages encore sous 1 : le triangle, aire 1/2. Pour 3 : 1/6. Pour n : 1/n!.', scene: sq((u, v) => (u + v < 1 ? 'o' : 's'), ['1/2']) },
      { say: 'E[N] = somme des P(N > n) = 1 + 1 + 1/2 + 1/6 + 1/24 + …', scene: bars([1, 1, 1 / 2, 1 / 6, 1 / 24, 1 / 120], { labels: ['0', '1', '2', '3', '4', '5'], c: 'o' }) },
      { say: 'Cette somme, c\'est le nombre e ≈ 2,718.', scene: big(['E=2.72'], 'o', 2) },
    ],
  },
  {
    id: 'buffon-needle',
    title: 'L\'aiguille de Buffon',
    cat: 'proba', level: 3,
    companies: ['Optiver'],
    source: { label: 'PracHub (variante Optiver)', url: 'https://prachub.com/interview-questions/probability-a-needle-of-length-3-4-crosses-two-lines-spaced-one-unit-apart' },
    prompt: 'Un parquet a des lignes espacées de 1. Tu laisses tomber au hasard une aiguille de longueur 3/4. Proba qu\'elle touche une ligne ?',
    en: 'Lines are spaced 1 apart. Drop a needle of length 3/4 at random. What is the probability it crosses a line? (Optiver variant: exactly two lines?)',
    hints: ['Deux nombres : distance du centre à la ligne, et angle.', 'Elle touche si x ≤ (L/2)·sin θ.', 'La moyenne de sin θ vaut 2/π.'],
    answer: { kind: 'number', value: 3 / (2 * Math.PI), tol: 0.01 },
    solution: '2L/π = 3/(2π) ≈ 0,48 (et « exactement 2 lignes » : 0, l\'aiguille est trop courte)',
    method: { name: 'Proba = aire', tip: 'Deux tirages uniformes = un point dans un carré. Mesure la zone qui marche.' },
    steps: [
      { say: 'Lignes espacées de 1, aiguilles de 3/4. Orange = l\'aiguille touche une ligne.', scene: needles, dur: 5 },
      { say: 'Angle en largeur, distance du centre à la ligne en hauteur. Orange = elle touche.', scene: sq((u, v) => (v <= 0.75 * Math.sin(Math.PI * u) ? 'o' : 's')) },
      { say: 'La moyenne de sin θ vaut 2/π. Aire orange = 2L/π.', scene: sq((u, v) => (v <= 0.75 * Math.sin(Math.PI * u) ? 'o' : 's'), ['2L', '/PI']) },
      { say: 'L = 3/4 : 3/(2π) ≈ 0,48. Piège Optiver : « exactement 2 lignes » vaut 0.', scene: big(['0.48'], 'o', 2) },
    ],
  },
  {
    id: 'secretary-problem',
    title: 'Le problème de la secrétaire',
    cat: 'proba', level: 3,
    companies: ['Classique'],
    source: { label: 'techinterview.org', url: 'https://www.techinterview.org/post/3233474772/secretary-problem-optimal-stopping-1-e-rule/' },
    prompt: 'n candidats passent un par un, dans un ordre au hasard. Après chacun, tu dis oui (fin) ou non (pour toujours). Comment maximiser la chance de prendre le meilleur ?',
    en: 'Secretary problem: n candidates in random order, irrevocable accept/reject after each. What strategy maximizes the probability of hiring the best, and what is that probability?',
    hints: ['Il faut d\'abord apprendre le niveau.', 'Observe sans choisir, puis sois exigeant.', 'Le bon seuil est n/e.'],
    answer: {
      kind: 'choice',
      options: ['Laisser passer les ~37 % premiers, puis prendre le 1er meilleur que tous', 'Prendre le premier au-dessus de la moyenne', 'Laisser passer la moitié, puis prendre le 1er meilleur que tous', 'Prendre toujours le dernier'],
      correct: 0,
    },
    solution: 'Rejeter les n/e premiers, puis prendre le 1er meilleur que tous : succès ≈ 1/e ≈ 37 %.',
    method: { name: 'Règle d\'arrêt 1/e', tip: 'Observe une fraction 1/e sans agir, puis prends le 1er record.' },
    steps: [
      { say: 'Les candidats passent un par un. Il faut répondre tout de suite, sans retour.', scene: cands(0, -1) },
      { say: 'Règle : observer les 37 % premiers sans choisir. Puis prendre le 1er meilleur que tous.', scene: cands(4, 5), dur: 5 },
      { say: 'Chance de gagner selon le seuil : maximum quand on observe 1/e ≈ 37 %.', scene: curve([{ f: x => (x > 0 ? -x * Math.log(x) : 0), c: 'b' }], { y1: 0.45, dots: [[1 / Math.E, 1 / Math.E, 'o']], caption: 'P(GAGNER)', xlabel: 'SEUIL' }) },
      { say: 'On prend le meilleur environ 37 % du temps, même avec 1 000 candidats.', scene: big(['1/E', '37%'], 'o', 2) },
    ],
  },
]
