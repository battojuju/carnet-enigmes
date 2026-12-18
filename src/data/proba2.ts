import type { Exercise } from '../lib/types'
import {
  type Scene, type Ink, type G, big, coins, dice, space, tree, bars, curve, layer,
  prog, count,
} from '../lib/pixel'

// ---------- scenes specific to these puzzles ----------

/** A 5x7 playing card with one letter */
function card(g: G, x: number, y: number, ch: string, c: Ink, edge: Ink = 'm') {
  g.rect(x, y, 5, 7, 'w'); g.frame(x, y, 5, 7, edge)
  g.text(ch, x + 1, y + 1, c)
}
const CARD_INK: Record<string, Ink> = { A: 'o', R: 'b' }
/** Cards dealt one by one, up to 8 per row; `hl` gets a green edge */
const cards = (seq: string, o: { hl?: number[]; ink?: (ch: string, i: number) => Ink; caption?: string } = {}): Scene => (g, t) => {
  const per = Math.min(seq.length, 8), rows = Math.ceil(seq.length / per)
  const x0 = Math.round((48 - (per * 6 - 1)) / 2)
  const y0 = o.caption ? 4 : Math.round((27 - (rows * 9 - 2)) / 2)
  const n = count(t, seq.length, 0.2)
  for (let i = 0; i < n; i++) {
    const ch = seq[i]
    card(g, x0 + (i % per) * 6, y0 + Math.floor(i / per) * 9, ch, o.ink?.(ch, i) ?? CARD_INK[ch] ?? 'm', o.hl?.includes(i) ? 'g' : 'm')
  }
  if (o.caption && n === seq.length) g.ctext(o.caption, 19, 'k')
}

/** n people on an ellipse, every pair joined by a line (a handshake) */
const kgraph = (n: number, o: { hl?: number; caption?: string } = {}): Scene => (g, t) => {
  const pts = Array.from({ length: n }, (_, k) => {
    const a = -Math.PI / 2 + (2 * Math.PI * k) / n
    return [Math.round(24 + 11 * Math.cos(a)), Math.round(11 + 9 * Math.sin(a))] as const
  })
  const edges: [number, number][] = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) edges.push([i, j])
  const e = count(t, edges.length, 0.08)
  edges.slice(0, e).forEach(([i, j]) => {
    const on = o.hl === undefined || i === o.hl || j === o.hl
    g.line(pts[i][0], pts[i][1], pts[j][0], pts[j][1], o.hl === undefined ? 'm' : on ? 'o' : 's')
  })
  pts.forEach(([x, y], k) => { g.rect(x - 1, y - 1, 3, 3, k === o.hl ? 'o' : 'k') })
  if (o.caption && e === edges.length) g.ctext(o.caption, 22, 'k')
}

/** A sock: leg 3x6 + foot */
function sock(g: G, x: number, y: number, c: Ink) { g.rect(x, y, 4, 8, c); g.rect(x + 4, y + 5, 3, 3, c) }
const socks = (cs: Ink[], o: { pair?: number[]; caption?: string } = {}): Scene => (g, t) => {
  const x0 = Math.round((48 - (cs.length * 11 - 4)) / 2)
  const n = count(t, cs.length, 0.5)
  for (let i = 0; i < n; i++) {
    sock(g, x0 + i * 11, 5, cs[i])
    if (o.pair?.includes(i) && t > cs.length * 0.5 + 0.3) g.rect(x0 + i * 11 - 1, 15, 9, 1, 'g')
  }
  if (o.caption && n === cs.length) g.ctext(o.caption, 19, 'k')
}
/** Two drawers (one per colour): 3 socks, one drawer must get 2 */
const drawers: Scene = (g, t) => {
  g.frame(4, 4, 18, 14, 'r'); g.frame(26, 4, 18, 14, 'b')
  const drops: [number, Ink][] = [[6, 'r'], [31, 'b'], [13, 'r']]
  drops.forEach(([x, c], i) => { if (t > 0.3 + i * 0.5) sock(g, x, 7, c) })
  if (t > 2) g.ctext('2 ICI', 20, 'g', 1, 13)
}

/** Three switches on top, three bulbs in the next room below */
const bulbs = (sw: boolean[], st: ('off' | 'on' | 'warm')[], labels = ['?', '?', '?']): Scene => (g, t) => {
  ;['A', 'B', 'C'].forEach((l, i) => {
    const x = 9 + i * 13
    g.frame(x, 1, 3, 6, 'k'); g.rect(x + 1, sw[i] ? 2 : 4, 1, 2, sw[i] ? 'g' : 'm')
    g.text(l, x + 5, 2, 'k')
  })
  for (let x = 0; x < 48; x += 2) g.cell(x, 9, 'm')
  st.forEach((s, i) => {
    const x = 10 + i * 13, y = 13
    const on = s === 'on' && t > 0.4, warm = s === 'warm' && t > 0.4
    const c: Ink = on ? 'y' : warm ? 'o' : 's'
    g.rect(x + 1, y, 3, 5, c); g.rect(x, y + 1, 5, 3, c); g.rect(x + 1, y + 5, 3, 2, 'm')
    if (on) for (const [dx, dy] of [[-2, 2], [6, 2], [-1, 0], [5, 0], [2, -2]]) g.cell(x + dx, y + dy, 'y')
    if (warm) { g.cell(x + 1, y - 2, 'r'); g.cell(x + 2, y - 3, 'r'); g.cell(x + 3, y - 2, 'r') }
    g.text(labels[i], x + 1, 21, labels[i] === '?' ? 'm' : 'o')
  })
}

/** Revolver cylinder: 6 chambers, bullets in 1 and 2, firing pin on top (chamber 0) */
const cylinder = (o: { hl?: boolean; caption?: string } = {}): Scene => (g, t) => {
  const pos = (k: number) => [Math.round(24 + 7 * Math.cos(-Math.PI / 2 + (k * Math.PI) / 3)), Math.round(11 + 7 * Math.sin(-Math.PI / 2 + (k * Math.PI) / 3))]
  g.rect(23, 10, 3, 3, 'm')
  for (let k = 0; k < 6; k++) {
    const [x, y] = pos(k)
    const bullet = k === 1 || k === 2
    let c: Ink = bullet ? 'k' : 's'
    if (o.hl && !bullet && t > 0.6) c = k === 0 ? 'r' : 'g'
    if (!o.hl && k === 0 && t > 0.6) c = 'g'
    g.rect(x - 1, y - 2, 3, 5, c); g.rect(x - 2, y - 1, 5, 3, c)
  }
  g.cell(24, 1, 'o'); g.rect(23, 0, 3, 1, 'o')
  if (o.caption && t > 1.2) g.ctext(o.caption, 22, o.hl ? 'r' : 'k')
}

/** Letters (top) slipped into envelopes (bottom); green when it is the right one */
const envelopes = (perm: number[], o: { hl?: number } = {}): Scene => (g, t) => {
  const X = (i: number) => 4 + i * 7
  perm.forEach((_, i) => { g.rect(X(i), 1, 5, 7, 'y'); g.text(String(i + 1), X(i) + 1, 2, 'k') })
  perm.forEach((_, j) => { g.rect(X(j), 19, 5, 7, 'b'); g.text(String(j + 1), X(j) + 1, 20, 'w') })
  const n = count(t, perm.length, 0.3)
  perm.slice(0, n).forEach((j, i) => {
    const ok = i === j
    const c: Ink = o.hl === undefined ? (ok ? 'g' : 'm') : i === o.hl ? 'o' : 's'
    g.line(X(i) + 2, 9, X(j) + 2, 17, c)
    if (ok && o.hl === undefined) { g.rect(X(j), 19, 5, 7, 'g'); g.text(String(j + 1), X(j) + 1, 20, 'w') }
  })
}

/** A tiny car */
function car(g: G, x: number, y: number, c: Ink) {
  g.rect(x, y + 1, 7, 2, c); g.rect(x + 2, y, 3, 1, c); g.cell(x + 1, y + 3, 'k'); g.cell(x + 5, y + 3, 'k')
}
const cars = (cs: Ink[]): Scene => (g, t) => {
  const n = count(t, cs.length, 0.4)
  for (let i = 0; i < n; i++) car(g, 3 + i * 9, 5, cs[i])
  if (n === cs.length) { car(g, 15, 14, 'o'); g.text('LYFT', 24, 14, 'k'); car(g, 15, 20, 'k'); g.text('UBER', 24, 20, 'k') }
}
/** The 10 ways to place 2 Ubers among 5 arrivals: column = one ordering, row = arrival rank */
const PAIRS: [number, number][] = []
for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) PAIRS.push([a, b])
const orders = (only?: number): Scene => space(10, 5, (i, j) => {
  const uber = PAIRS[i].includes(j)
  if (only !== undefined && i !== only) return uber ? 'm' : 's'
  return uber ? 'k' : 'o'
}, { every: 0.03 })

/** Two uneven ropes. stage 0: one end lit; 1: A from both ends, B from one; 2: then B from both ends */
const gA = (u: number) => u ** 1.6, gB = (u: number) => 1 - (1 - u) ** 1.5
const ropes = (stage: 0 | 1 | 2): Scene => (g, t) => {
  const L = 7, W = 37, X = (u: number) => L + Math.round(u * W)
  const p = prog(t, 0.3, 2.5)
  const tau = stage === 0 ? 0.5 * p : stage === 1 ? 0.5 * p : 0.5 + 0.25 * p
  g.text('A', 1, 6, 'k'); g.text('B', 1, 15, 'k')
  const seg = (y: number, a: number, b: number, fa: boolean, fb: boolean) => {
    if (b <= a) return
    g.rect(X(a), y, X(b) - X(a), 2, 'k')
    if (fa) g.rect(X(a) - 1, y - 1, 2, 4, 'o')
    if (fb) g.rect(X(b) - 1, y - 1, 2, 4, 'o')
  }
  if (stage === 0) {
    seg(7, gA(tau), 1, true, false)
    g.rect(X(0.5), 10, 1, 4, 'm'); g.text('1/2', X(0.5) + 2, 10, 'm')
    seg(16, 0, 1, false, false)
  } else {
    if (tau < 0.5) seg(7, gA(tau), gA(1 - tau), true, true)
    seg(16, gB(tau), stage === 2 ? gB(1.5 - tau) : 1, tau < 0.75, stage === 2 && tau < 0.75)
  }
  g.ctext(`${Math.round(tau * 60)} MIN`, 21, p >= 1 ? 'o' : 'm')
}

/** Boxes as numbered tiles on two loops: box k holds the number of the next box */
const LOOPS: { ids: number[]; cx: number; cy: number; r: number }[] = [
  { ids: [1, 5, 3], cx: 11, cy: 13, r: 6 },
  { ids: [2, 8, 6, 4, 7], cx: 34, cy: 13, r: 8 },
]
const cycles = (mode: 'path' | 'all'): Scene => (g, t) => {
  LOOPS.forEach((lp, li) => {
    const n = lp.ids.length
    const P = (k: number) => {
      const a = -Math.PI / 2 + (2 * Math.PI * k) / n
      return [Math.round(lp.cx + lp.r * Math.cos(a)), Math.round(lp.cy + lp.r * Math.sin(a))]
    }
    const lit = mode === 'path' ? (li === 0 ? count(t, n, 0.6, 0.4) : 0) : n
    const on: Ink = mode === 'all' ? (li === 0 ? 'g' : 'b') : 'o'
    for (let k = 0; k < n; k++) {
      const [a, b] = P(k), [c, d] = P((k + 1) % n)
      g.line(a, b, c, d, k < lit ? on : 's')
    }
    for (let k = 0; k < n; k++) {
      const [x, y] = P(k)
      const hot = k < lit || (mode === 'path' && li === 0 && k === 0)
      g.rect(x - 2, y - 3, 5, 7, 'w'); g.frame(x - 2, y - 3, 5, 7, hot ? on : 'm')
      g.text(String(lp.ids[k]), x - 1, y - 2, 'k')
    }
  })
}

/** Binary test: 8 bottles (columns), 3 rats (rows); rat k drinks where bit k is 1 */
function rat(g: G, x: number, y: number, c: Ink) {
  g.rect(x, y, 4, 2, c); g.cell(x + 4, y + 1, c); g.cell(x - 1, y + 1, c); g.cell(x, y + 2, c); g.cell(x + 3, y + 2, c)
}
const binTable = (stage: 0 | 1 | 2): Scene => (g, t) => {
  const CX = (i: number) => 14 + i * 4, RY = (k: number) => 14 + k * 4
  for (let i = 0; i < 8; i++) {
    const bad = stage === 2 && i === 5 && t > 0.5
    g.rect(CX(i) + 1, 1, 1, 2, bad ? 'r' : 'b'); g.rect(CX(i), 3, 3, 4, bad ? 'r' : 'b')
    g.text(String(i), CX(i), 8, bad ? 'r' : 'm')
  }
  const shown = stage === 0 ? count(t, 24, 0.06) : 24
  for (let k = 0; k < 3; k++) {
    const dead = stage === 2 && t > 1.2 && ((5 >> (2 - k)) & 1) === 1
    rat(g, 4, RY(k), dead ? 'r' : 'k')
    for (let i = 0; i < 8; i++) {
      if (k * 8 + i >= shown) continue
      const bit = (i >> (2 - k)) & 1
      const hot = stage === 2 && i === 5 && t > 0.5
      if (bit) g.rect(CX(i), RY(k), 3, 3, hot ? 'r' : stage === 0 ? 'k' : 'o')
      else g.cell(CX(i) + 1, RY(k) + 1, 'm')
    }
  }
}

/** The 6 unordered triples summing to 9, each with its number of orderings */
const trios: Scene = (g, t) => {
  const rows: [string, number][] = [['126', 6], ['135', 6], ['234', 6], ['144', 3], ['225', 3], ['333', 1]]
  rows.forEach(([s, c], i) => {
    if (t < i * 0.3) return
    const x = i < 3 ? 1 : 28, y = 2 + (i % 3) * 7
    g.text(s, x, y, 'k')
    for (let k = 0; k < c; k++) g.rect(x + 13 + k * 2, y, 1, 5, 'o')
  })
  if (t > 2) g.ctext('TOTAL 25', 22, 'o')
}

/** Coin sequence coloured by run, with red marks where the face changes */
const runs = (seq: string, cap: string): Scene => {
  const id: number[] = []
  for (let i = 0; i < seq.length; i++) id.push(i === 0 ? 0 : id[i - 1] + (seq[i] !== seq[i - 1] ? 1 : 0))
  const x0 = Math.round((48 - (seq.length * 6 - 1)) / 2)
  return layer(coins(seq, { hl: i => id[i] % 2 === 1, caption: cap }), (g, t) => {
    if (t < seq.length * 0.3 + 0.3) return
    for (let i = 1; i < seq.length; i++) if (seq[i] !== seq[i - 1]) g.rect(x0 + i * 6 - 1, 2, 1, 10, 'r')
  })
}

const SUMS3 = [1, 3, 6, 10, 15, 21, 25, 27, 27, 25, 21, 15, 10, 6, 3, 1] // ways for sums 3..18

// ---------- exercises ----------

export const PROBA2: Exercise[] = [
  {
    id: 'handshakes-32',
    title: 'Les poignées de main',
    cat: 'proba', level: 1,
    companies: ['Old Mission Capital'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/count-the-handshakes-when-each-of-32-people-shakes-every-other-hand-once' },
    prompt: '32 personnes se rencontrent. Chacune serre la main de chaque autre, une seule fois. Combien de poignées de main en tout ?',
    en: 'A group of 32 people meets, and each person shakes hands with every other person exactly once. How many handshakes take place in total?',
    hints: ['Une poignée de main = une paire de personnes.', 'Chacun serre 31 mains.', '32 × 31 compte chaque poignée deux fois.'],
    answer: { kind: 'number', value: 496, tol: 0 },
    solution: '32 × 31 / 2 = 496',
    method: { name: 'Compter les paires', tip: 'n objets forment n(n−1)/2 paires : chaque paire est comptée deux fois sinon.' },
    steps: [
      { say: 'Petit exemple avec 6 personnes. Chaque trait est une poignée de main.', scene: kgraph(6) },
      { say: 'Chacun serre 5 mains : 6 × 5 = 30. Mais chaque trait a deux bouts, il est compté deux fois.', scene: kgraph(6, { hl: 0 }) },
      { say: 'Donc 6 × 5 / 2 = 15 poignées de main.', scene: kgraph(6, { caption: '15' }) },
      { say: 'Pour 32 personnes : 32 × 31 / 2 = 496.', scene: big(['496'], 'o', 3) },
    ],
  },
  {
    id: 'socks-pair',
    title: 'Chaussettes dans le noir',
    cat: 'proba', level: 1,
    companies: ['Webtrends'],
    source: { label: 'Glassdoor', url: 'https://www.glassdoor.ca/Interview/Webtrends-Interview-E8998-RVW1993100.htm' },
    prompt: 'Dans le noir, un tiroir contient 10 chaussettes rouges et 10 bleues. Combien en sortir, au minimum, pour être sûr d\'avoir une paire de même couleur ?',
    en: 'A drawer in a completely dark room holds 20 socks of two colours. What is the minimum number you must grab to be sure of a matching pair?',
    hints: ['Imagine la pire malchance.', 'Deux chaussettes peuvent être de couleurs différentes.', 'Il n\'y a que 2 couleurs.'],
    answer: { kind: 'number', value: 3, tol: 0 },
    solution: '3 chaussettes',
    method: { name: 'Principe des tiroirs', tip: 'Plus d\'objets que de cases : deux tombent forcément dans la même.' },
    steps: [
      { say: 'Pire cas : la 1re est rouge, la 2e est bleue. Pas encore de paire.', scene: socks(['r', 'b']) },
      { say: 'La 3e est rouge ou bleue. Elle complète forcément une paire.', scene: socks(['r', 'b', 'r'], { pair: [0, 2] }) },
      { say: '2 couleurs = 2 tiroirs. 3 chaussettes dans 2 tiroirs : un tiroir en a 2.', scene: drawers },
      { say: 'Réponse : 3. Avec k couleurs, il en faut k + 1.', scene: big(['3'], 'o', 4) },
    ],
  },
  {
    id: 'three-switches-bulbs',
    title: '3 interrupteurs, 3 ampoules',
    cat: 'proba', level: 1,
    companies: ['LinkedIn'],
    source: { label: 'Glassdoor', url: 'https://www.glassdoor.sg/Interview/You%E2%80%99re-in-a-room-with-three-light-switches-each-of-which-controls-one-of-three-light-bulbs-in-the-next-room-Your-task-is-QTN_221730.htm' },
    prompt: '3 interrupteurs ici, 3 ampoules dans la pièce d\'à côté. Tu n\'y entres qu\'une fois. Comment savoir quel interrupteur allume quelle ampoule ?',
    en: 'You are in a room with three light switches, each controlling one of three bulbs in the next room. You can enter that room only once. How do you find which switch controls which bulb?',
    hints: ['Allumée / éteinte : 2 états seulement.', 'Une ampoule allumée chauffe.', 'Allumée, éteinte chaude, éteinte froide.'],
    answer: {
      kind: 'choice',
      options: [
        'Allumer A 10 min, l\'éteindre, allumer B, entrer : allumée = B, chaude = A, froide = C',
        'Allumer A et B, entrer : l\'ampoule éteinte est C',
        'Impossible en une seule visite',
        'Allumer A, B, C l\'un après l\'autre en regardant sous la porte',
      ],
      correct: 0,
    },
    solution: 'A allumé 10 min puis éteint, B allumé : allumée = B, chaude = A, froide = C.',
    method: { name: 'Trouver un 3e état', tip: 'Pas assez d\'états visibles ? Cherche une autre trace (ici, la chaleur).' },
    steps: [
      { say: 'Allumée ou éteinte : 2 états. Pour 3 interrupteurs, il en faut 3.', scene: bulbs([false, false, false], ['off', 'off', 'off']) },
      { say: 'Allume A pendant 10 minutes. Son ampoule chauffe.', scene: bulbs([true, false, false], ['off', 'off', 'on']) },
      { say: 'Éteins A, allume B, puis entre dans la pièce.', scene: bulbs([false, true, false], ['on', 'off', 'warm']) },
      { say: 'Allumée = B. Éteinte mais chaude = A. Froide = C.', scene: bulbs([false, true, false], ['on', 'off', 'warm'], ['B', 'C', 'A']) },
    ],
  },
  {
    id: 'ace-before-king',
    title: 'L\'As avant le Roi',
    cat: 'proba', level: 1,
    companies: ['Classique'],
    source: { label: 'QuantVault (variante)', url: 'https://quantvault.org/problem-325-aces-before-kings-probability-via-exchangeability.html' },
    prompt: 'On retourne un jeu de 52 cartes bien mélangé, une carte à la fois. Proba que le premier As sorte avant le premier Roi ?',
    en: 'A well-shuffled 52-card deck is dealt one card at a time. What is the probability that the first ace appears before the first king?',
    hints: ['Les 44 autres cartes ne changent rien.', 'Garde seulement les 4 As et les 4 Rois.', 'Échange les mots « As » et « Roi ».'],
    answer: { kind: 'number', value: 0.5 },
    solution: '1/2',
    method: { name: 'Symétrie', tip: 'Si échanger deux rôles ne change rien, ils ont la même proba.' },
    steps: [
      { say: 'Les cartes tombent une à une. Seuls les As (A) et les Rois (R) comptent.', scene: cards('59R2A7R3', { ink: ch => CARD_INK[ch] ?? 's' }) },
      { say: 'Ne garde que les 4 As et les 4 Rois : 8 cartes dans un ordre au hasard.', scene: cards('RAARRARA') },
      { say: 'Échange A et R : chaque ordre a son miroir, aussi probable. Le 1er est A ou R à égalité.', scene: cards('RAARRARAARRAARAR', { hl: [0, 8] }) },
      { say: 'Réponse : 1/2, par pure symétrie.', scene: big(['1/2'], 'o', 4) },
    ],
  },
  {
    id: 'three-dice-sum-9',
    title: 'Trois dés qui font 9',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'PracHub (relance)', url: 'https://prachub.com/interview-questions/probability-that-two-fair-dice-sum-to-9' },
    prompt: 'Tu lances 3 dés équilibrés. Quelle est la proba que la somme fasse 9 ?',
    en: 'With three fair dice, what is the probability that the total is 9?',
    hints: ['Il y a 6 × 6 × 6 = 216 issues.', 'Liste les trios : 1+2+6, 3+3+3…', 'Chaque trio vaut 6, 3 ou 1 ordres.'],
    answer: { kind: 'number', value: 25 / 216, tol: 0.002 },
    solution: '25/216 ≈ 11,6 %',
    method: { name: 'Compter les cas favorables', tip: 'Total des cas, cas qui marchent, divise.' },
    steps: [
      { say: '3 dés : 6 × 6 × 6 = 216 issues, toutes aussi probables.', scene: dice([2, 5, 1], { caption: '216 ISSUES' }) },
      { say: 'Trios qui font 9 : 6 ordres s\'ils sont tous différents, 3 avec un double, 1 pour 333.', scene: trios },
      { say: '25 issues donnent 9. C\'est près du sommet de la bosse.', scene: bars(SUMS3, { hl: [6], labels: SUMS3.map((_, i) => (i === 0 ? '3' : i === 6 ? '9' : i === 15 ? '18' : '')), c: 'm' }) },
      { say: 'Proba = 25/216 ≈ 11,6 %.', scene: big(['25/216'], 'o', 2) },
    ],
  },
  {
    id: 'russian-roulette',
    title: 'Roulette russe : tourner ou pas ?',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'eFinancialCareers', url: 'https://www.efinancialcareers.com/news/2010/10/fridays-killer-question-i-have-a-revolver-which-holds-up-to-six-bullets' },
    prompt: 'Revolver à 6 trous, 2 balles côte à côte. On tourne le barillet, on tire : clic, rien. Avant le 2e coup, vaut-il mieux retourner le barillet ?',
    en: 'A six-chamber revolver holds two bullets in adjacent chambers. The cylinder is spun and the first pull clicks. Should you spin again before the second pull?',
    hints: ['Le 1er coup était sur un trou vide.', 'Sans tourner, on passe au trou suivant.', 'Un seul des 4 vides précède une balle.'],
    answer: {
      kind: 'choice',
      options: ['Ne pas tourner : 1/4 de risque', 'Tourner : 1/3 de risque, c\'est mieux', 'Peu importe : 1/3 dans les deux cas', 'Tourner : 1/4 de risque'],
      correct: 0,
    },
    solution: 'Ne pas tourner : risque 1/4, contre 1/3 en tournant.',
    method: { name: 'Lister l\'univers', tip: 'Écris tous les cas égaux, raye ceux exclus, compte.' },
    steps: [
      { say: '6 trous, 2 balles côte à côte. Clic : on était sur l\'un des 4 trous vides.', scene: cylinder({ caption: 'CLIC' }) },
      { say: 'Sans tourner, on passe au trou suivant. Un seul des 4 vides est juste avant les balles.', scene: cylinder({ hl: true, caption: '1 SUR 4' }) },
      { say: 'Tourner ? Non : risque 1/4. Oui : 2 balles sur 6 = 1/3.', scene: bars([1 / 4, 1 / 3], { labels: ['NON', 'OUI'], hl: [0], c: 'r', caption: 'RISQUE' }) },
      { say: 'Ne tourne pas : 3/4 de survie contre 2/3.', scene: big(['3/4', 'VS 2/3'], 'o', 2) },
    ],
  },
  {
    id: 'letters-envelopes',
    title: 'Lettres dans les enveloppes',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'kojino/120-DS-Interview-Questions (Q14)', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/probability.md' },
    prompt: '10 lettres, 10 enveloppes adressées. Tu glisses les lettres au hasard, une par enveloppe. En moyenne, combien arrivent dans la bonne enveloppe ?',
    en: 'You put n letters into n addressed envelopes uniformly at random. What is the expected number of letters that end up in the correct envelope?',
    hints: ['Regarde une seule lettre.', 'Elle tombe bien avec proba 1/10.', 'Additionne les moyennes de chaque lettre.'],
    answer: { kind: 'number', value: 1, tol: 0.01 },
    solution: '1 (pour tout n)',
    method: { name: 'Linéarité de l\'espérance', tip: 'Découpe en petits événements 0/1 et additionne leurs probas.' },
    steps: [
      { say: 'Exemple avec 6 lettres glissées au hasard. Vert = bonne enveloppe.', scene: envelopes([1, 0, 2, 4, 3, 5]) },
      { say: 'Une lettre seule : 1 chance sur n de tomber dans la sienne.', scene: envelopes([1, 0, 2, 4, 3, 5], { hl: 2 }) },
      { say: 'Moyenne d\'une somme = somme des moyennes, même si les lettres dépendent les unes des autres.', scene: bars([1, 1, 1, 1, 1, 1], { labels: ['1', '2', '3', '4', '5', '6'], caption: '6 X 1/6 = 1', c: 'g' }) },
      { say: 'n × 1/n = 1. Une lettre bien placée en moyenne, quel que soit n.', scene: big(['1'], 'o', 4) },
    ],
  },
  {
    id: 'uber-lyft-order',
    title: 'Uber ou Lyft d\'abord ?',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'kojino/120-DS-Interview-Questions (Q11)', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/probability.md' },
    prompt: 'Tu commandes 2 Uber et 3 Lyft. Ils arrivent dans un ordre au hasard. Proba que les 3 Lyft arrivent tous avant les 2 Uber ?',
    en: 'You call 2 UberX and 3 Lyft cars; their arrival times are i.i.d. What is the probability that all the Lyfts arrive first?',
    hints: ['Seules les places des Uber comptent.', 'Choisir 2 places parmi 5 : combien de façons ?', 'C(5,2) = 10, une seule convient.'],
    answer: { kind: 'number', value: 0.1 },
    solution: '1/C(5,2) = 1/10',
    method: { name: 'Choisir les places', tip: 'Ordre de 2 types = choisir les places d\'un type : C(n,k) cas égaux.' },
    steps: [
      { say: '5 voitures arrivent dans un ordre au hasard : 3 Lyft et 2 Uber.', scene: cars(['o', 'k', 'o', 'o', 'k']) },
      { say: 'Seules les places des 2 Uber comptent. Chaque colonne est un ordre d\'arrivée possible.', scene: orders() },
      { say: '10 ordres, tous égaux. Un seul met les 3 Lyft devant.', scene: orders(9) },
      { say: 'Réponse : 1/10.', scene: big(['1/10'], 'o', 3) },
    ],
  },
  {
    id: 'coin-runs',
    title: 'Les séries de pile ou face',
    cat: 'proba', level: 2,
    companies: ['Goldman Sachs'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/expected-number-of-runs-in-coin-tosses' },
    prompt: 'Tu lances une pièce 21 fois. Une série = un bloc de résultats identiques (FFPF fait 3 séries). Combien de séries en moyenne ?',
    en: 'Compute the expected number of same-side runs in 21 fair coin tosses.',
    hints: ['Compte les changements entre voisins.', 'Séries = 1 + nombre de changements.', 'Chaque frontière change avec proba 1/2.'],
    answer: { kind: 'number', value: 11, tol: 0 },
    solution: '1 + 20 × 1/2 = 11',
    method: { name: 'Linéarité de l\'espérance', tip: 'Découpe en petits événements 0/1 et additionne leurs probas.' },
    steps: [
      { say: 'FFPPPFP : 4 séries. Une nouvelle série commence à chaque changement (trait rouge).', scene: runs('FFPPPFP', '4 SERIES') },
      { say: 'Donc séries = 1 + nombre de changements entre deux lancers voisins.', scene: big(['SERIES =', '1 + CHANGES'], 'k', 1) },
      { say: '21 lancers : 20 frontières. Chacune change avec proba 1/2 : 10 changements en moyenne.', scene: space(10, 2, (i, j) => ((i * 7 + j * 3) % 4 < 2 ? 'o' : 'm'), { caption: '10 CHANGENT' }) },
      { say: 'Moyenne : 1 + 10 = 11 séries.', scene: big(['11'], 'o', 4) },
    ],
  },
  {
    id: 'full-house',
    title: 'Un full au poker',
    cat: 'proba', level: 2,
    companies: ['Classique'],
    source: { label: 'Final Round AI (Q9)', url: 'https://www.finalroundai.com/blog/probability-interview-questions' },
    prompt: 'Tu tires 5 cartes d\'un jeu de 52. Proba d\'avoir un full (3 cartes d\'une valeur + 2 d\'une autre) ?',
    en: 'What is the probability of getting a full house in a 5-card poker hand?',
    hints: ['Valeur du brelan, puis 3 couleurs sur 4.', 'Valeur de la paire parmi les 12 autres.', 'Divise par C(52,5) = 2 598 960.'],
    answer: { kind: 'number', value: 3744 / 2598960, tol: 0.0001 },
    solution: '3 744 / 2 598 960 ≈ 0,144 % (1 sur 694)',
    method: { name: 'Principe multiplicatif', tip: 'Construis l\'objet choix par choix, multiplie le nombre de façons.' },
    steps: [
      { say: 'Un full : trois cartes d\'une valeur, deux d\'une autre. Ici trois 7 et deux Rois.', scene: cards('777RR', { ink: (_, i) => (i % 2 ? 'k' : 'r') }) },
      { say: 'Le brelan : 13 valeurs × 4 façons de choisir 3 couleurs = 52.', scene: cards('777', { ink: (_, i) => (i % 2 ? 'k' : 'r'), caption: '13 X 4 = 52' }) },
      { say: 'La paire : 12 valeurs restantes × 6 façons de choisir 2 couleurs = 72.', scene: cards('RR', { ink: (_, i) => (i % 2 ? 'k' : 'r'), caption: '12 X 6 = 72' }) },
      { say: '52 × 72 = 3 744 fulls, sur 2 598 960 mains possibles.', scene: big(['3744', '/2598960'], 'k', 1) },
      { say: 'Proba ≈ 0,144 % : environ 1 main sur 694.', scene: big(['0.14%'], 'o', 2) },
    ],
  },
  {
    id: 'rope-45-min',
    title: 'Deux cordes, 45 minutes',
    cat: 'proba', level: 2,
    companies: ['Meta'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/measure-forty-five-minutes-with-two-unevenly-burning-ropes' },
    prompt: 'Deux cordes brûlent chacune en 60 min, mais de façon irrégulière. Avec un briquet et sans montre, comment mesurer exactement 45 min ?',
    en: 'You have two ropes; each takes exactly 60 minutes to burn but at a non-uniform rate. With only a lighter and no clock, measure exactly 45 minutes.',
    hints: ['La moitié de la longueur ne vaut pas 30 min.', 'Allumée des 2 bouts, une corde dure 30 min.', 'Après 30 min, l\'autre corde a 30 min de feu.'],
    answer: {
      kind: 'choice',
      options: [
        'A par les 2 bouts et B par 1 bout ; quand A finit, allumer l\'autre bout de B',
        'Brûler la moitié de A, puis le quart de B',
        'Allumer A et B par les 2 bouts en même temps',
        'Plier A en quatre et brûler trois morceaux',
      ],
      correct: 0,
    },
    solution: 'A des 2 bouts + B d\'un bout ; à 30 min, allumer l\'autre bout de B : il finit à 45 min.',
    method: { name: 'Penser en temps restant', tip: 'Ignore la longueur, suis le temps de feu qui reste.' },
    steps: [
      { say: 'Le feu avance de façon irrégulière : à 30 min, il n\'est pas forcément au milieu.', scene: ropes(0) },
      { say: 'Allume A par les 2 bouts et B par 1 bout. A finit pile à 30 min.', scene: ropes(1) },
      { say: 'B a encore 30 min de feu. Allume son autre bout : il finit en 15 min.', scene: ropes(2) },
      { say: '30 + 15 = 45 minutes.', scene: big(['30+15', '=45'], 'o', 2) },
    ],
  },
  {
    id: 'prisoners-100',
    title: '100 prisonniers, 100 boîtes',
    cat: 'proba', level: 3,
    companies: ['Classique'],
    source: { label: 'techinterview.org', url: 'https://www.techinterview.org/post/3233474566/prisoners-hats-light-bulbs-brainteasers/' },
    prompt: '100 prisonniers, 100 boîtes avec leurs numéros mélangés. Chacun ouvre 50 boîtes. Si tous trouvent leur numéro, ils sont libres. Meilleure proba de succès ?',
    en: '100 prisoners, 100 boxes containing their numbers in random order. Each opens 50 boxes; all must find their own number. Best strategy and its success probability?',
    hints: ['Au hasard : (1/2)^100, presque zéro.', 'Ouvre ta boîte, puis suis le numéro trouvé.', 'Échec seulement si une boucle dépasse 50.'],
    answer: { kind: 'number', value: 0.3118, tol: 0.01 },
    solution: '≈ 31 % en suivant les boucles (1 − 1/51 − … − 1/100)',
    method: { name: 'Suivre les cycles', tip: 'Une permutation se découpe en boucles : raisonne sur leur longueur.' },
    steps: [
      { say: 'Au hasard, chacun réussit 1 fois sur 2. Tous ensemble : (1/2)^100. Presque zéro.', scene: curve([{ f: x => 0.5 ** (x * 12), c: 'r' }], { caption: 'AU HASARD', xlabel: 'N' }) },
      { say: 'Astuce : ouvre la boîte à ton numéro, puis celle du numéro trouvé, et ainsi de suite.', scene: cycles('path'), dur: 5 },
      { say: 'Ton chemin forme une boucle qui revient à ton numéro. Tu gagnes si elle a au plus 50 boîtes.', scene: cycles('all') },
      { say: 'Tous gagnent si aucune boucle ne dépasse 50. Ça arrive 31 fois sur 100.', scene: space(10, 10, (i, j) => (j * 10 + i < 31 ? 'g' : 'r'), { size: 1, every: 0.015 }) },
      { say: 'Réponse : 1 − (1/51 + … + 1/100) ≈ 31 %.', scene: big(['31%'], 'o', 3) },
    ],
  },
  {
    id: 'penney-hht-htt',
    title: 'FFP contre FPP',
    cat: 'proba', level: 3,
    companies: ['Classique'],
    source: { label: 'Wikipédia, Penney\'s game', url: 'https://en.wikipedia.org/wiki/Penney%27s_game' },
    prompt: 'On lance une pièce jusqu\'à voir FFP ou FPP (F = face, P = pile). Proba que FFP arrive en premier ?',
    en: 'Flip a fair coin until either HHT or HTT appears. What is the probability that HHT appears first?',
    hints: ['Rien ne compte avant le premier F.', 'Après FF, qui gagne forcément ?', 'Après FP : P perd, F ramène à « F ».'],
    answer: { kind: 'number', value: 2 / 3 },
    solution: '2/3',
    method: { name: 'Conditionner sur le 1er coup', tip: 'Écris des états, une équation par état, puis résous.' },
    steps: [
      { say: 'Avant le 1er F, rien ne compte. Appelons p la proba de gagner depuis F.', scene: coins('PPF', { hl: [2] }) },
      { say: 'Après FF, le premier P donne FFP. FFP gagne à coup sûr.', scene: coins('FFFFP', { hl: [2, 3, 4] }) },
      { say: 'Depuis F : un F (1/2) gagne. Un P (1/2) mène à FP.', scene: tree([{ label: '1/2', leaf: 'GAGNE', c: 'g' }, { label: '1/2', leaf: 'FP', c: 'b' }], { root: 'F' }) },
      { say: 'Depuis FP : P donne FPP, perdu. F ramène à l\'état F.', scene: tree([{ label: 'P', leaf: 'PERDU', c: 'r' }, { label: 'F', leaf: 'ETAT F', c: 'm' }], { root: 'FP' }) },
      { say: 'p = 1/2 + 1/4 × p, donc p = 2/3. FFP gagne 2 fois sur 3.', scene: big(['P=1/2+P/4', 'P = 2/3'], 'o', 1) },
    ],
  },
  {
    id: 'poisoned-wine-rats',
    title: '1 000 bouteilles, 1 poison',
    cat: 'proba', level: 3,
    companies: ['Classique'],
    source: { label: 'The Wall Street Quants', url: 'https://thewallstreetquants.com/solution/tower/find-poisoned-wine-with-minimal-rats' },
    prompt: '1 000 bouteilles, une seule empoisonnée. Le poison tue en 24 h et tu n\'as qu\'une seule série de tests. Combien de rats au minimum pour la trouver ?',
    en: 'Given 1000 bottles of wine, one is poisoned. How many rats do you need to find it if you only get one round of testing?',
    hints: ['Chaque rat finit vivant ou mort : 1 bit.', 'n rats donnent 2^n résultats possibles.', '2^10 = 1 024.'],
    answer: { kind: 'number', value: 10, tol: 0 },
    solution: '10 rats (2^10 = 1 024 ≥ 1 000)',
    method: { name: 'Coder en binaire', tip: 'Chaque test oui/non est un bit : n bits séparent 2^n cas.' },
    steps: [
      { say: 'Exemple : 8 bouteilles, 3 rats. On écrit chaque numéro en binaire, en colonne.', scene: binTable(0) },
      { say: 'Chaque rat a sa ligne : il boit dans chaque bouteille marquée d\'un carré.', scene: binTable(1) },
      { say: 'Bouteille 5 = 101 empoisonnée : les rats 1 et 3 meurent. On lit 101, donc 5.', scene: binTable(2) },
      { say: 'Il faut 2^n ≥ 1 000. 2^10 = 1 024, donc 10 rats suffisent.', scene: big(['2^10=1024', '10 RATS'], 'o', 1) },
    ],
  },
]
