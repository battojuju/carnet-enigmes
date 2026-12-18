import type { Exercise } from '../lib/types'
import { type Scene, type Ink, bars, big, count, curve, prog, rng, scatter, textW } from '../lib/pixel'

// ---------- scenes specific to classic-ML puzzles ----------

/** Gradient descent on f(w) = 5w², starting at w = 1, step factor (1 - 10η) */
const bowl = (eta: number, label: string): Scene => (g, t) => {
  const X = (w: number) => 24 + (w / 1.5) * 21, Y = (w: number) => 25 - ((5 * w * w) / 11.25) * 17
  for (let x = 3; x <= 45; x++) { const y = Y(((x - 24) / 21) * 1.5); if (y >= 8) g.cell(x, y, 'm') }
  const clampP = (w: number): [number, number] => [Math.max(1, Math.min(46, X(w))), Math.max(8, Y(w))]
  const n = count(t, 6, 0.4)
  let w = 1
  for (let i = 0; i < n; i++) {
    const [x, y] = clampP(w)
    const next = w * (1 - 10 * eta)
    const out = Math.abs(next) > 1.5
    if (i < n - 1 && !out) { const [x2, y2] = clampP(next); g.line(x, y, x2, y2, 'o') }
    g.rect(x - 1, y - 1, 2, 2, i === 0 ? 'k' : out ? 'r' : 'o')
    if (out) break
    w = next
  }
  g.ctext(label, 1, 'k')
}

/** Two people with age and income */
const people: Scene = (g, t) => {
  g.text('AGE', 10, 2, 'm'); g.text('EUR', 28, 2, 'm')
  const rows: [number, string, string, Ink][] = [[9, '30', '50000', 'b'], [17, '60', '51000', 'o']]
  rows.forEach(([y, a, s, c], i) => {
    if (t < i * 0.5) return
    g.cell(5, y, c); g.rect(4, y + 1, 3, 2, c); g.cell(4, y + 3, c); g.cell(6, y + 3, c)
    g.text(a, 12, y, 'k'); g.text(s, 26, y, 'k')
  })
}

/** Deterministic clouds of points */
const R1 = rng(5)
const SEP = Array.from({ length: 30 }, () => [R1(), R1()] as [number, number])
  .filter(([x, y]) => Math.abs(y - (0.15 + 0.7 * x)) > 0.08)
  .map(([x, y]) => [x, y, y > 0.15 + 0.7 * x ? 'o' : 'b'] as [number, number, Ink])
const R2 = rng(9)
const DIAG = Array.from({ length: 24 }, () => { const u = R2() * 0.8 - 0.4, v = (R2() - 0.5) * 0.16; return [0.5 + u, 0.5 + 0.5 * u + v, 'b'] as [number, number, Ink] })
const FLAT = Array.from({ length: 24 }, () => [R2(), 0.45 + R2() * 0.08, 'b'] as [number, number, Ink])
const LINE = Array.from({ length: 16 }, (_, i) => { const x = (i + 0.5) / 16; return [x, 0.2 + 0.6 * x + (R2() - 0.5) * 0.2, 'b'] as [number, number, Ink] })

/** Points inside a circle (blue) vs outside (orange): a curved boundary */
const ring: Scene = (g, t) => {
  const r = rng(13), n = count(t, 60, 0.03)
  for (let i = 0; i < 60; i++) {
    const x = 3 + r() * 42, y = 2 + r() * 23, d = Math.hypot(x - 24, (y - 13) * 1.2)
    if (i >= n || Math.abs(d - 8) < 2) continue
    g.rect(x, y, 1, 1, d < 8 ? 'b' : 'o')
  }
  if (t > 1.5) for (let a = 0; a < 360; a += 4) g.cell(24 + 8 * Math.cos((a * Math.PI) / 180), 13 + (8 / 1.2) * Math.sin((a * Math.PI) / 180), 'k')
}

/** Word boxes, optional separator between them, optional red link */
const words = (ws: string[], o: { sep?: string; cap?: string; link?: boolean } = {}): Scene => (g, t) => {
  const gap = o.sep ? 9 : 4
  const wsz = ws.map(w => textW(w) + 4)
  let x = Math.round((48 - (wsz.reduce((a, b) => a + b) + gap * (ws.length - 1))) / 2)
  const mids: number[] = []
  ws.forEach((w, i) => {
    if (t < i * 0.4) return
    g.frame(x, 6, wsz[i], 9, 'k'); g.text(w, x + 2, 8, 'b'); mids.push(x + wsz[i] / 2)
    if (o.sep && i < ws.length - 1) g.text(o.sep, x + wsz[i] + 3, 8, 'o')
    x += wsz[i] + gap
  })
  if (o.link && mids.length > 1 && t > 1) { g.line(mids[0], 16, mids[0], 18, 'r'); g.line(mids[0], 18, mids[1], 18, 'r'); g.line(mids[1], 16, mids[1], 18, 'r') }
  if (o.cap && t > 0.8) g.ctext(o.cap, 21, o.link ? 'r' : 'k')
}

/** Two blobs and one point exactly in the middle */
const blobs = (mode: 'none' | 'hard' | 'soft'): Scene => (g, t) => {
  const r = rng(21), n = count(t, 60, 0.02)
  for (let i = 0; i < 60; i++) {
    const a = r() * 2 * Math.PI, d = Math.sqrt(r()) * 7, left = i % 2 === 0
    if (i < n) g.cell((left ? 10 : 38) + d * Math.cos(a), 13 + d * Math.sin(a) * 0.9, left ? 'b' : 'o')
  }
  const show = t > 1
  if (mode === 'none' || !show) g.rect(23, 12, 3, 3, 'k')
  else if (mode === 'hard') { g.rect(23, 12, 3, 3, 'b'); g.line(18, 13, 22, 13, 'b') }
  else { g.rect(23, 12, 2, 3, 'b'); g.rect(25, 12, 1, 3, 'o'); g.cell(24, 12, 'o') }
  if (mode !== 'none' && show) g.ctext(mode === 'hard' ? 'K-MEANS' : 'GMM 50/50', 1, 'k')
  if (mode === 'hard' && show) g.ctext('100% BLEU', 21, 'b')
}

/** Decision-tree split of 5 blue / 5 orange into {4 blue} and {1 blue, 5 orange} */
const split = (stage: number): Scene => (g, t) => {
  const ball = (x: number, y: number, c: Ink) => { g.rect(x, y + 1, 3, 1, c); g.rect(x + 1, y, 1, 3, c) }
  const row = (cs: Ink[], cx: number, y: number) => { const x0 = Math.round(cx - (cs.length * 4 - 1) / 2); cs.forEach((c, i) => ball(x0 + i * 4, y, c)) }
  row(['b', 'b', 'b', 'b', 'b', 'o', 'o', 'o', 'o', 'o'], 24, 1)
  g.ctext(stage === 3 && t > 0.5 ? '0.5->0.17' : 'G=0.5', 5, stage === 3 ? 'o' : 'k')
  if (stage < 1) return
  const p = prog(t, 0, 0.5)
  g.line(24, 11, 11, 13, 'm', p); g.line(24, 11, 34, 13, 'm', p)
  if (p < 1) return
  row(['b', 'b', 'b', 'b'], 11, 14); row(['b', 'o', 'o', 'o', 'o', 'o'], 34, 14)
  g.ctext('G=0', 19, stage === 1 ? 'g' : 'k', 1, 11)
  if (stage >= 2) g.ctext('G=.28', 19, stage === 2 ? 'o' : 'k', 1, 34)
}

/** Trees: deep ones side by side (bagging) or stumps in a chain (boosting) */
const forest = (serial: boolean): Scene => (g, t) => {
  const tree = (x: number, y: number, s: number) => {
    for (let k = 0; k < 3; k++) g.rect(x + (2 - k) * s, y + k * s, (2 * k + 1) * s, s, 'g')
    g.rect(x + 2 * s, y + 3 * s, s, 2 * s, 'm')
  }
  if (!serial) { const n = count(t, 4, 0.3); for (let i = 0; i < n; i++) tree(3 + i * 11, 6, 2); g.ctext('PARALLELE', 20, 'k') }
  else {
    const n = count(t, 5, 0.4)
    for (let i = 0; i < n; i++) { tree(2 + i * 9, 10, 1); if (i) g.text('>', i * 9 - 2, 11, 'o') }
    g.ctext('EN SERIE', 20, 'k')
  }
}

/** Several noisy curves (grey) and their average (blue). shared = errors move together */
const wiggles = (shared: boolean, cap: string): Scene => {
  const ph = [0, 1, 2, 3].map(k => (k * Math.PI) / 2)
  const fs = ph.map(p => ({ f: (x: number) => 0.5 + 0.25 * Math.sin(5 * x) + (shared ? 0.15 * Math.sin(19 * x) + 0.04 * Math.sin(23 * x + p) : 0.15 * Math.sin(19 * x + p)), c: 'm' as Ink }))
  const avg = (x: number) => fs.reduce((a, { f }) => a + f(x), 0) / fs.length
  return curve([...fs, { f: avg, c: 'b' }], { caption: cap })
}

/** Scores on a 0..1 line: positives (green) above, negatives (red) below */
const scoreLine: Scene = (g, t) => {
  const X = (s: number) => 4 + Math.round(s * 40)
  g.rect(4, 13, 41, 1, 'k'); g.text('0', 3, 15, 'm'); g.text('1', 43, 15, 'm')
  const pts: [number, string, Ink, boolean][] = [[0.9, '.9', 'g', true], [0.6, '.6', 'g', true], [0.7, '.7', 'r', false], [0.3, '.3', 'r', false]]
  pts.forEach(([s, l, c, up], i) => {
    if (t < i * 0.3) return
    g.rect(X(s) - 1, up ? 9 : 15, 3, 3, c); g.ctext(l, up ? 3 : 20, c, 1, X(s))
  })
}

/** 2x2 table of (positive, negative) pairs; colored once `reveal` */
const pairs = (reveal: boolean): Scene => (g, t) => {
  const P = [0.9, 0.6], N = [0.7, 0.3], lp = ['.9', '.6'], ln = ['.7', '.3']
  ln.forEach((l, i) => g.text(l, 22 + i * 10, 2, 'r'))
  lp.forEach((l, j) => g.text(l, 10, 10 + j * 8, 'g'))
  P.forEach((p, j) => N.forEach((n, i) => {
    if (t < (j * 2 + i) * 0.2) return
    const ok = p > n, on = reveal && t > 1
    g.rect(19 + i * 10, 8 + j * 8, 9, 7, on ? (ok ? 'g' : 'r') : 's')
    if (on) g.text(ok ? 'OK' : 'NO', 21 + i * 10, 9 + j * 8, 'w')
  }))
}

/** Timeline: predict now, churn later, refund after churn */
const timeline = (mode: 'plain' | 'leak' | 'cut'): Scene => (g, t) => {
  g.rect(2, 13, 43, 1, 'k'); g.text('>', 44, 11, 'k')
  const marks: [number, string, boolean][] = [[13, 'PREDIT', true], [26, 'CHURN', false], [38, 'REMB', true]]
  marks.forEach(([x, l, up], i) => {
    if (t < i * 0.4) return
    const late = x > 13
    const c: Ink = mode === 'cut' && late ? 's' : mode === 'leak' && l === 'REMB' ? 'r' : i === 0 ? 'b' : 'k'
    g.rect(x, 11, 1, 5, c); g.ctext(l, up ? 4 : 18, c, 1, x)
  })
  if (mode === 'cut' && t > 1) { g.rect(15, 8, 1, 11, 'g'); g.ctext('STOP', 22, 'g', 1, 8) }
}

/** Fraction of each axis needed to hold 1% of uniform points, in 1, 2 or 10 dimensions */
const cube = (d: 1 | 2 | 10): Scene => (g, t) => {
  const side = Math.pow(0.01, 1 / d), p = prog(t, 0.2, 1)
  const label = d === 1 ? '1D: 0.01' : d === 2 ? '2D: 0.1' : '10D: 0.63'
  if (d === 1) { g.rect(4, 11, 40, 2, 'k'); g.rect(4, 10, Math.max(1, Math.round(40 * side * p)), 4, 'o') }
  else { g.frame(14, 1, 20, 20, 'k'); const s = Math.max(1, Math.round(18 * side * p)); g.rect(15, 20 - s, s, s, 'o') }
  if (p >= 1) g.ctext(label, 22, 'o')
}

export const ML2: Exercise[] = [
  // ---------------- level 1 ----------------
  {
    id: 'knn-feature-scaling', title: 'kNN sans normalisation', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/why-does-knn-require-feature-scaling' },
    prompt: 'kNN sur 2 features : âge (ans) et salaire (€). Alice : 30 ans, 50 000 €. Bob : 60 ans, 51 000 €. Sans normalisation, quelle feature décide de la distance ?',
    en: 'Why does KNN require feature scaling?',
    hints: ['Écris la distance euclidienne entre Alice et Bob.', 'Compare 30² et 1000².'],
    answer: { kind: 'choice', correct: 0, options: ['Le salaire', "L'âge", 'Les deux autant', 'Aucune des deux'] },
    solution: 'Le salaire : 1000² écrase 30². Standardise les features avant un kNN.',
    method: { name: 'Mettre à la même échelle', tip: 'Une distance mélange des unités : ramène chaque feature à variance 1.' },
    steps: [
      { say: 'Alice : 30 ans, 50 000 €. Bob : 60 ans, 51 000 €. Sont-ils proches ?', scene: people },
      { say: "Distance² = 30² + 1000². L'âge pèse 900, le salaire un million.", scene: bars([900, 1000000], { hl: [1], labels: ['AGE', 'EUR'], caption: 'DISTANCE^2' }) },
      { say: "Le kNN ne voit que le salaire. 30 ans d'écart ne comptent pour rien.", scene: big(['EUR', 'GAGNE'], 'o') },
      { say: "Standardise (âge ÷ 15, salaire ÷ 20 000) : l'âge redevient décisif. Réponse : le salaire.", scene: bars([4, 0.0025], { hl: [0], labels: ['AGE', 'EUR'], caption: 'STANDARDISE' }) },
    ],
  },
  {
    id: 'logistic-linear-boundary', title: 'La frontière de la logistique', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: 'Régression logistique sur 2 features, seuil 0,5. Quelle forme a la frontière de décision ?',
    en: 'Is logistic regression a linear model? Why?',
    hints: ['σ(z) > 0,5 exactement quand z > 0.', 'z = w₁x₁ + w₂x₂ + b.'],
    answer: { kind: 'choice', correct: 0, options: ['Une droite', 'Une courbe en S', 'Un cercle', 'Ça dépend des données'] },
    solution: 'Une droite (un hyperplan) : σ(z) = 0,5 ⇔ w·x + b = 0.',
    method: { name: 'Lire le seuil', tip: 'Seuil sur une fonction croissante de w·x = seuil sur w·x : frontière linéaire.' },
    steps: [
      { say: 'La logistique calcule z = w·x + b, puis σ(z) : une proba en S.', scene: curve([{ f: x => 1 / (1 + Math.exp(-12 * (x - 0.5))), c: 'b' }], { caption: 'SIGMA(Z)', xlabel: 'Z' }) },
      { say: 'On prédit 1 si σ(z) > 0,5, donc si z > 0.', scene: curve([{ f: x => 1 / (1 + Math.exp(-12 * (x - 0.5))), c: 'b' }, { f: () => 0.5, c: 'm' }], { caption: 'SEUIL 0.5', xlabel: 'Z', dots: [[0.5, 0.5, 'o']] }) },
      { say: 'z = 0 est une équation linéaire : la frontière est une droite.', scene: scatter(SEP, { line: [0.15, 0.7], caption: 'DROITE' }) },
      { say: "Réponse : une droite. Pour une frontière courbe, ajoute des features comme x².", scene: ring },
    ],
  },
  {
    id: 'naive-bayes-naive', title: 'Pourquoi « naïf » ?', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'Chip Huyen, ML Interviews', url: 'https://huyenchip.com/ml-interviews-book/contents/8.1.2-questions.html' },
    prompt: 'Un classifieur Naive Bayes trie des tweets positifs / négatifs. Qu’est-ce qui le rend « naïf » ?',
    en: 'How is Naive Bayes classifier naive?',
    hints: ['Regarde comment il calcule P(mots | classe).', 'Il multiplie les probas mot par mot.'],
    answer: { kind: 'choice', correct: 0, options: [
      'Il suppose les mots indépendants, sachant la classe',
      'Il suppose les classes équiprobables',
      'Il ignore la classe a priori',
      'Il ne marche qu’avec 2 classes',
    ] },
    solution: 'Il suppose les features indépendantes sachant la classe : P(mots | +) = Π P(mot | +).',
    method: { name: 'Indépendance conditionnelle', tip: 'Supposer l’indépendance transforme une loi jointe impossible en simple produit.' },
    steps: [
      { say: 'Un tweet : « top film ». Positif ou négatif ?', scene: words(['TOP', 'FILM'], { cap: 'POSITIF ?' }) },
      { say: 'Bayes : P(+ | mots) est proportionnel à P(mots | +) × P(+).', scene: big(['BAYES'], 'b') },
      { say: 'Naïf : on suppose les mots indépendants sachant la classe. On multiplie P(top | +) × P(film | +).', scene: words(['TOP', 'FILM'], { sep: 'X', cap: 'P(MOT SI +)' }) },
      { say: 'Réponse : l’indépendance. Fausse (« pas » et « mal » vont ensemble), mais ça classe souvent bien.', scene: words(['PAS', 'MAL'], { link: true, cap: 'LIES' }) },
    ],
  },
  {
    id: 'kmeans-vs-gmm', title: 'k-means ou GMM ?', cat: 'ml', level: 1,
    companies: ['Tubi'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/implement-k-means-and-compare-with-gmm' },
    prompt: 'Deux clusters identiques. Un point tombe pile au milieu. Que lui donnent k-means et une GMM ?',
    en: 'Implement K-Means, then: how does a Gaussian Mixture Model differ from K-Means?',
    hints: ['k-means : chaque point va au centre le plus proche.', 'GMM : une proba par cluster.'],
    answer: { kind: 'choice', correct: 0, options: [
      'k-means : un seul cluster ; GMM : 50 % / 50 %',
      'Les deux : 50 % / 50 %',
      'k-means : 50 % / 50 % ; GMM : un seul cluster',
      'Les deux le rejettent comme outlier',
    ] },
    solution: 'k-means tranche (assignation dure) ; la GMM donne 50/50 (assignation douce).',
    method: { name: 'Dur ou doux', tip: 'k-means = cas limite d’une GMM à variances égales qui tendent vers 0.' },
    steps: [
      { say: 'Deux groupes de points. Un point noir tombe pile au milieu.', scene: blobs('none') },
      { say: 'k-means : chaque point va à UN centre, le plus proche. Tout ou rien.', scene: blobs('hard') },
      { say: 'GMM : chaque groupe est une cloche. Le point reçoit une proba par groupe.', scene: blobs('soft') },
      { say: 'Réponse : k-means tranche, la GMM dit 50/50. Elle gère aussi des groupes allongés.', scene: big(['DUR', 'DOUX'], 'o') },
    ],
  },

  // ---------------- level 2 ----------------
  {
    id: 'learning-rate-too-large', title: 'Learning rate trop grand', cat: 'ml', level: 2,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/what-happens-during-optimization-if-the-learning-rate-is-set-too-large' },
    prompt: 'Descente de gradient sur f(w) = 5w². Au-delà de quel learning rate η diverge-t-elle ?',
    en: 'What happens if the learning rate is too large? On f(w) = 5w², which learning rates converge, oscillate, or diverge?',
    hints: ['Le gradient vaut 10w.', 'Un pas multiplie w par (1 − 10η).', 'Diverge si |1 − 10η| > 1.'],
    answer: { kind: 'number', value: 0.2, tol: 0.001 },
    solution: 'η > 0,2 : chaque pas multiplie w par |1 − 10η| > 1. Entre 0,1 et 0,2, ça oscille mais converge.',
    method: { name: 'Facteur par pas', tip: 'Sur une parabole, chaque pas multiplie l’écart par (1 − η·courbure) : il faut |…| < 1.' },
    steps: [
      { say: 'Un pas : w ← w − η·10w = w(1 − 10η). η = 0,05 : facteur 0,5, on descend.', scene: bowl(0.05, 'ETA=0.05') },
      { say: 'η = 0,15 : facteur −0,5. On saute de l’autre côté, mais on se rapproche.', scene: bowl(0.15, 'ETA=0.15') },
      { say: 'η = 0,25 : facteur −1,5. Chaque saut est plus grand : ça explose.', scene: bowl(0.25, 'ETA=0.25') },
      { say: 'Limite : |1 − 10η| = 1, soit η = 0,2. Au-delà, ça diverge.', scene: big(['ETA', '>0.2'], 'o') },
    ],
  },
  {
    id: 'gini-split', title: 'Gini d’un split', cat: 'ml', level: 2,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/what-is-gini-impurity' },
    prompt: 'Un nœud : 5 bleus, 5 orange. Le split donne gauche = 4 bleus, droite = 1 bleu + 5 orange. Gini pondéré après le split ?',
    en: 'What is Gini impurity, and how does a decision tree use it to pick a split?',
    hints: ['Gini = 1 − Σ p².', 'Calcule chaque enfant, puis pondère par sa taille.'],
    answer: { kind: 'number', value: 1 / 6, tol: 0.005 },
    solution: '4/10 × 0 + 6/10 × 10/36 = 1/6 ≈ 0,17 (contre 0,5 avant).',
    method: { name: 'Moyenne pondérée', tip: 'L’impureté d’un split = moyenne des enfants, pondérée par leur taille.' },
    steps: [
      { say: 'Avant : 5 bleus, 5 orange. Gini = 1 − 0,5² − 0,5² = 0,5.', scene: split(0) },
      { say: 'Gauche : 4 bleus, tout pur. Gini = 0.', scene: split(1) },
      { say: 'Droite : 1 bleu, 5 orange. Gini = 1 − (1/6)² − (5/6)² = 10/36 ≈ 0,28.', scene: split(2) },
      { say: 'Pondéré par la taille : 0,4 × 0 + 0,6 × 0,28 = 1/6 ≈ 0,17.', scene: split(3) },
    ],
  },
  {
    id: 'rf-vs-boosting', title: 'Random forest vs boosting', cat: 'ml', level: 2,
    companies: ['TikTok'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/compare-random-forests-and-boosted-trees-bias-variance-speed' },
    prompt: 'Random forest et gradient boosting combinent des arbres. Que réduit surtout chacun ?',
    en: 'Compare Random Forests with Gradient-Boosted Decision Trees such as XGBoost (bias vs. variance, speed).',
    hints: ['RF : des arbres profonds, moyennés.', 'Boosting : de petits arbres, qui corrigent les erreurs.'],
    answer: { kind: 'choice', correct: 0, options: [
      'RF : la variance ; boosting : le biais',
      'RF : le biais ; boosting : la variance',
      'Les deux : surtout le biais',
      'Les deux : surtout la variance',
    ] },
    solution: 'RF moyenne des arbres profonds → moins de variance. Le boosting empile des arbres faibles → moins de biais.',
    method: { name: 'Compromis biais/variance', tip: 'Moyenner baisse la variance ; corriger pas à pas baisse le biais.' },
    steps: [
      { say: 'Random forest : des arbres profonds, entraînés en parallèle sur des échantillons différents.', scene: forest(false) },
      { say: 'Chacun surapprend à sa façon. La moyenne (bleu) efface leur bruit : moins de variance.', scene: wiggles(false, 'MOYENNE') },
      { say: 'Boosting : de petits arbres en série. Chacun corrige l’erreur des précédents.', scene: forest(true) },
      { say: 'L’erreur baisse arbre après arbre : moins de biais. Réponse : RF → variance, boosting → biais.', scene: bars([10, 6, 3.5, 2, 1.2, 0.7], { labels: ['1', '2', '3', '4', '5', '6'], caption: 'ERREUR' }) },
    ],
  },
  {
    id: 'pca-scaling', title: 'PCA sans standardiser', cat: 'ml', level: 2,
    companies: ['Experian'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/explain-pca-and-l2-normalization-in-machine-learning' },
    prompt: 'PCA sur deux features : taille (en m) et salaire (en €), sans standardiser. Où pointe la 1re composante ?',
    en: 'Explain how PCA achieves dimensionality reduction, and when you would standardize features first.',
    hints: ['PCA cherche la direction de variance maximale.', 'Compare la variance des mètres et des euros.'],
    answer: { kind: 'choice', correct: 0, options: ["Presque sur l'axe salaire", "Presque sur l'axe taille", 'À 45°, entre les deux', 'Nulle part : PCA échoue'] },
    solution: 'Sur l’axe salaire : sa variance (≈ 10⁸ €²) écrase celle de la taille. Standardise d’abord.',
    method: { name: 'Mettre à la même échelle', tip: 'PCA suit la variance brute : des unités différentes faussent tout.' },
    steps: [
      { say: 'PCA cherche la direction où les points s’étalent le plus : la 1re composante.', scene: scatter(DIAG, { line: [0.25, 0.5], caption: 'PC1' }) },
      { say: 'Taille en m : variance ≈ 0,01. Salaire en € : variance ≈ 100 millions.', scene: bars([0.01, 1e8], { hl: [1], labels: ['TAILLE', 'EUR'], caption: 'VARIANCE' }) },
      { say: 'Le salaire domine : PC1 colle à son axe. La taille est ignorée.', scene: scatter(FLAT, { line: [0.49, 0], caption: 'PC1 = EUR' }) },
      { say: "Réponse : l'axe salaire. Standardise d'abord, chaque feature à variance 1.", scene: big(['Z-SCORE'], 'o', 1) },
    ],
  },
  {
    id: 'roc-auc-pairs', title: 'L’AUC à la main', cat: 'ml', level: 2,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: 'Scores du modèle : positifs 0,9 et 0,6 ; négatifs 0,7 et 0,3. Quelle est l’AUC ROC ?',
    en: 'What is AUC (AU ROC)? How do you interpret the score?',
    hints: ['AUC = P(score d’un positif > score d’un négatif).', 'Compare toutes les paires positif / négatif.'],
    answer: { kind: 'number', value: 0.75, tol: 0.001 },
    solution: '3 paires bien rangées sur 4 : AUC = 0,75.',
    method: { name: 'Compter les paires', tip: 'AUC = part des paires (positif, négatif) bien ordonnées.' },
    steps: [
      { say: 'AUC = chance qu’un positif au hasard (vert) ait un score plus haut qu’un négatif (rouge).', scene: scoreLine },
      { say: '2 positifs × 2 négatifs = 4 paires à comparer.', scene: pairs(false) },
      { say: '0,6 contre 0,7 : la seule paire mal rangée.', scene: pairs(true) },
      { say: '3 paires bien rangées sur 4 : AUC = 0,75.', scene: big(['0.75'], 'o') },
    ],
  },
  {
    id: 'data-leakage', title: 'Trop beau pour être vrai', cat: 'ml', level: 2,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/what-is-data-leakage' },
    prompt: 'Modèle de churn : AUC 0,99 hors ligne, 0,70 en prod. Feature n°1 : « montant remboursé à la fin du contrat ». Le problème ?',
    en: 'What is data leakage? Validation AUC is 0.99 on a problem where 0.75 would be good. How do you find the leaking feature?',
    hints: ['Quand connaît-on ce remboursement ?', 'Avant ou après la résiliation ?'],
    answer: { kind: 'choice', correct: 0, options: [
      'Fuite : la feature n’existe qu’après la résiliation',
      'Surapprentissage : trop d’arbres',
      'Drift : les clients ont changé',
      'Rien : le modèle est excellent',
    ] },
    solution: 'Fuite de la cible : la feature est connue seulement après le churn. Ne garde que ce qu’on sait au moment de prédire.',
    method: { name: 'Qu’est-ce qu’on sait quand ?', tip: 'Chaque feature doit exister au moment de la prédiction ; sinon, elle triche.' },
    steps: [
      { say: '0,99 hors ligne, 0,70 en prod. Trop beau pour être vrai.', scene: bars([99, 70], { hl: [1], labels: ['OFF', 'PROD'], caption: 'AUC' }) },
      { say: 'On prédit maintenant. Le churn arrive après. Le remboursement, encore après.', scene: timeline('plain') },
      { say: 'Ce remboursement n’existe que si le client est parti : il contient la réponse.', scene: timeline('leak') },
      { say: 'Réponse : fuite. Ne garde que ce qu’on sait au moment de prédire.', scene: timeline('cut') },
    ],
  },
  {
    id: 'curse-of-dimensionality', title: 'Le fléau de la dimension', cat: 'ml', level: 2,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: 'Points uniformes dans le cube [0, 1]¹⁰. Quel côté doit avoir un sous-cube pour contenir 1 % des points ?',
    en: 'What is the curse of dimensionality? Why do we care about it?',
    hints: ['Volume d’un cube de côté c en 10D : c¹⁰.', 'Résous c¹⁰ = 0,01.'],
    answer: { kind: 'number', value: 0.631, tol: 0.01 },
    solution: 'c = 0,01^(1/10) ≈ 0,63 : les « voisins » couvrent 63 % de chaque axe.',
    method: { name: 'Raisonner sur les volumes', tip: 'En grande dimension, tout volume utile s’étend sur presque tout l’axe.' },
    steps: [
      { say: 'En 1D, 1 % des points tient dans un segment de longueur 0,01.', scene: cube(1) },
      { say: 'En 2D, il faut un carré de côté 0,1, car 0,1² = 1 %.', scene: cube(2) },
      { say: 'En 10D : côté¹⁰ = 0,01, donc côté = 0,01^(1/10) ≈ 0,63.', scene: cube(10) },
      { say: 'Réponse : 0,63. Les voisins « proches » sont loin : le kNN souffre.', scene: curve([{ f: x => Math.pow(0.01, 1 / (1 + 19 * x)), c: 'b' }], { caption: 'COTE', xlabel: 'DIMENSION', dots: [[9 / 19, 0.631, 'o']] }) },
    ],
  },

  // ---------------- level 3 ----------------
  {
    id: 'adam-vs-adamw', title: 'Adam vs AdamW', cat: 'ml', level: 3,
    companies: ['Mistral AI'],
    source: { label: 'PracHub (listing)', url: 'https://prachub.com/interview-questions/explain-adam-adamw-and-decoupled-weight-decay' },
    prompt: 'Avec Adam, pourquoi ajouter λ‖w‖² à la perte ne donne pas la même chose que la weight decay d’AdamW ?',
    en: 'Explain Adam and AdamW. Why is adding an L2 penalty to the loss generally different from decoupled weight decay under Adam?',
    hints: ['Adam divise chaque gradient par √v.', 'Le terme λw passe-t-il aussi dans cette division ?'],
    answer: { kind: 'choice', correct: 0, options: [
      'Adam divise aussi λw par √v : les poids à gros gradients sont moins freinés',
      'AdamW n’utilise pas de momentum',
      'L2 et weight decay diffèrent même en SGD simple',
      'AdamW utilise un learning rate plus grand',
    ] },
    solution: 'Dans Adam, la pénalité L2 passe par la division par √v ; AdamW applique w ← w − ηλw à part, pareil pour tous.',
    method: { name: 'Découpler les effets', tip: 'Un terme qui passe dans l’adaptation d’Adam change de sens : sors-le.' },
    steps: [
      { say: 'En SGD, ajouter λ‖w‖² à la perte = rétrécir w un peu à chaque pas. Même chose.', scene: big(['SGD:', 'L2 = WD'], 'k', 1) },
      { say: 'Adam divise chaque gradient par √v, sa taille récente. Chaque poids a son propre pas.', scene: bars([0.1, 0.5, 2, 5], { labels: ['W1', 'W2', 'W3', 'W4'], caption: 'TAILLE GRAD' }) },
      { say: 'L2 dans la perte : λw est divisé aussi. Les poids à gros gradients ne sont presque plus freinés.', scene: bars([10, 2, 0.5, 0.2], { hl: [2, 3], labels: ['W1', 'W2', 'W3', 'W4'], caption: 'DECAY ADAM' }) },
      { say: 'AdamW applique w ← w − ηλw hors d’Adam : même freinage pour tous.', scene: bars([1, 1, 1, 1], { labels: ['W1', 'W2', 'W3', 'W4'], c: 'g', caption: 'ADAMW' }) },
    ],
  },
  {
    id: 'l2-gaussian-prior', title: 'L2 = prior gaussien', cat: 'ml', level: 3,
    companies: ['Classique'],
    source: { label: 'PracHub', url: 'https://prachub.com/interview-questions/map-linear-regression-with-laplace-prior' },
    prompt: 'Régression linéaire, bruit N(0, σ²), prior w ~ N(0, τ²). Le MAP revient à minimiser ‖y − Xw‖² + λ‖w‖². Combien vaut λ ?',
    en: 'MAP linear regression: which prior on the weights gives ridge regression, and what is the matching penalty?',
    hints: ['Écris −log P(données | w) − log P(w).', '−log d’une gaussienne = un carré divisé par 2 × variance.', 'Multiplie tout par 2σ².'],
    answer: { kind: 'choice', correct: 0, options: ['σ² / τ²', 'τ² / σ²', '1 / τ²', 'σ² × τ²'] },
    solution: 'λ = σ²/τ² : un prior étroit (τ petit) donne une forte régularisation. Un prior de Laplace donnerait L1.',
    method: { name: 'Pénalité = −log prior', tip: 'MAP : la perte vient du bruit, la régularisation vient du prior.' },
    steps: [
      { say: 'MAP : on maximise P(w | données), soit on minimise −log P(données | w) − log P(w).', scene: big(['MAP'], 'b') },
      { say: 'Bruit gaussien : −log donne ‖y − Xw‖² / 2σ². Les moindres carrés.', scene: scatter(LINE, { line: [0.2, 0.6], caption: 'BRUIT GAUSS' }) },
      { say: 'Prior N(0, τ²) : −log donne ‖w‖² / 2τ². Une parabole : la pénalité L2 !', scene: curve([{ f: x => 0.9 * Math.exp(-(((x - 0.5) / 0.15) ** 2) / 2), c: 'b' }, { f: x => 3.6 * (x - 0.5) ** 2, c: 'o' }], { caption: 'PRIOR -> L2', xlabel: 'W' }) },
      { say: 'Multiplie par 2σ² : λ = σ²/τ². Prior étroit → forte régularisation.', scene: curve([{ f: x => Math.exp(-(((x - 0.5) / 0.06) ** 2) / 2), c: 'o' }, { f: x => 0.45 * Math.exp(-(((x - 0.5) / 0.2) ** 2) / 2), c: 'b' }], { caption: 'ETROIT=FORT', xlabel: 'W' }) },
    ],
  },
  {
    id: 'bagging-correlated-trees', title: 'Moyenner des arbres corrélés', cat: 'ml', level: 3,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: '100 arbres, chacun de variance σ² = 1, corrélés deux à deux avec ρ = 0,5. Variance de leur moyenne ?',
    en: 'Why do we need randomization in random forest? (Why does bagging reduce variance, and what limits it?)',
    hints: ['Indépendants : la variance serait σ²/n.', 'Var = ρσ² + (1 − ρ)σ²/n.'],
    answer: { kind: 'number', value: 0.505, tol: 0.003 },
    solution: '0,5 + 0,5/100 = 0,505. Le plancher ρσ² ne baisse jamais : RF tire des features au hasard pour baisser ρ.',
    method: { name: 'Variance d’une moyenne', tip: 'Moyenne de n termes corrélés : ρσ² + (1 − ρ)σ²/n.' },
    steps: [
      { say: 'Arbres indépendants : la moyenne de n arbres a une variance σ²/n. Elle fond.', scene: curve([{ f: x => 1 / (1 + 30 * x), c: 'b' }], { caption: 'RHO = 0', xlabel: 'N ARBRES' }) },
      { say: 'Mais ils voient les mêmes données : ils se trompent ensemble. La moyenne garde l’erreur.', scene: wiggles(true, 'RHO = 0.5') },
      { say: 'Var = ρσ² + (1 − ρ)σ²/n. Le premier terme reste, même avec 1000 arbres.', scene: curve([{ f: () => 0.5, c: 'r' }, { f: x => 0.5 + 0.5 / (1 + 30 * x), c: 'b' }], { caption: 'PLANCHER', xlabel: 'N ARBRES' }) },
      { say: 'Ici : 0,5 + 0,5/100 = 0,505. D’où les features au hasard du random forest : baisser ρ.', scene: big(['0.505'], 'o') },
    ],
  },
]
