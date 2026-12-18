import type { Exercise } from '../lib/types'
import { bars, big, coins, count, curve, net, prog, space, textW, type Scene } from '../lib/pixel'

// ---------- small helpers ----------
const bell = (n: number, w: number) =>
  Array.from({ length: n }, (_, i) => Math.round(4 + 100 * Math.exp(-(((i - (n - 1) / 2) / w) ** 2) / 2)))
const sm = (v: number[]) => { const e = v.map(Math.exp); const s = e.reduce((a, b) => a + b); return e.map(x => x / s) }

// Two archery targets: left = biased (tight, off-centre), right = high variance (spread around centre).
const targets: Scene = (g, t) => {
  for (const [cx, label] of [[12, 'BIAIS'], [36, 'VAR.']] as const) {
    g.frame(cx - 7, 3, 15, 15, 'k'); g.frame(cx - 4, 6, 9, 9, 'm'); g.rect(cx - 1, 9, 3, 3, 'o')
    g.ctext(label, 20, 'k', 1, cx)
  }
  const A = [[4, -6], [5, -5], [3, -5], [4, -4], [6, -6], [5, -7]]
  const B = [[-5, 3], [3, -6], [1, 4], [-6, -3], [4, 1], [-2, -5]]
  const n = count(t, 6, 0.3)
  A.slice(0, n).forEach(([dx, dy]) => g.rect(12 + dx, 10 + dy, 2, 2, 'b'))
  B.slice(0, n).forEach(([dx, dy]) => g.rect(36 + dx, 10 + dy, 2, 2, 'b'))
}

// L1 diamond / L2 circle, then loss contours growing until they first touch the constraint.
const geo = (kind: 'l1' | 'l2', loss: boolean): Scene => (g, t) => {
  const cx = 18, cy = 13, r = 8
  g.line(4, cy, 46, cy, 'm'); g.line(cx, 1, cx, 25, 'm')
  const pts: [number, number][] = []
  if (kind === 'l1') {
    const c: [number, number][] = [[cx + r, cy], [cx, cy - r], [cx - r, cy], [cx, cy + r], [cx + r, cy]]
    for (let e = 0; e < 4; e++) for (let k = 0; k < 40; k++) {
      const u = k / 40
      pts.push([c[e][0] + (c[e + 1][0] - c[e][0]) * u, c[e][1] + (c[e + 1][1] - c[e][1]) * u])
    }
  } else for (let a = 0; a < 2 * Math.PI; a += 0.03) pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
  pts.slice(0, Math.ceil(pts.length * prog(t, 0, 0.8))).forEach(([x, y]) => g.cell(x, y, 'b'))
  if (!loss) return
  // Unregularised optimum up-right; ax/ay chosen so the L1 contour first touches the right-hand corner.
  const ex = 33, ey = 9, ax = 1.3, ay = 1
  let best = Infinity, touch = pts[0]
  for (const p of pts) { const s = Math.hypot((p[0] - ex) / ax, (p[1] - ey) / ay); if (s < best) { best = s; touch = p } }
  g.rect(ex, ey, 1, 1, 'k')
  ;[0.35, 0.7, 1].forEach((k, i) => {
    if (t < 1 + i * 0.5) return
    for (let a = 0; a < 2 * Math.PI; a += 0.02) g.cell(ex + best * k * ax * Math.cos(a), ey + best * k * ay * Math.sin(a), 'o')
  })
  if (t > 2.5) g.rect(touch[0] - 1, touch[1] - 1, 3, 3, 'g')
}

// Vertical pipelines of boxes (one column per method), boxes appear one by one.
const pipe = (cols: string[][]): Scene => (g, t) => {
  let k = 0
  cols.forEach((boxes, ci) => {
    const cx = cols.length === 1 ? 24 : 12 + ci * 24
    boxes.forEach((b, i) => {
      if (t < k++ * 0.5) return
      const w = textW(b) + 4, x = Math.round(cx - w / 2), y = 1 + i * 9
      g.frame(x, y, w, 7, 'k'); g.text(b, x + 2, y + 1, i === boxes.length - 1 ? 'o' : 'k')
      if (i) { g.cell(cx, y - 2, 'k'); g.cell(cx, y - 1, 'k') }
    })
  })
}

// Noisy points around y = 0.3 + 0.4x, and a curve that goes through every one of them.
const PTS: [number, number][] = [[0.1, 0.44], [0.25, 0.32], [0.4, 0.55], [0.55, 0.42], [0.7, 0.66], [0.85, 0.57]]
const wiggle = (x: number) => {
  if (x <= PTS[0][0]) return PTS[0][1]
  for (let i = 0; i < PTS.length - 1; i++) {
    const [x0, y0] = PTS[i], [x1, y1] = PTS[i + 1]
    if (x <= x1) { const u = (1 - Math.cos(((x - x0) / (x1 - x0)) * Math.PI)) / 2; return y0 + (y1 - y0) * u }
  }
  return PTS[PTS.length - 1][1]
}
const dotsB = PTS.map(([x, y]) => [x, y, 'b'] as [number, number, 'b'])

const LOGITS = [3, 2.2, 1.5, 1, 0.3, -0.5]
const ATT = [2, 0.5, -1, 0.25, -1.5, 0.75] // scores after /sqrt(d_k); x8 = raw scores
const maskA = (l: number, i: number) => (l === 1 && [0, 2, 3].includes(i)) || (l === 2 && [1, 4, 5].includes(i))
const maskB = (l: number, i: number) => (l === 1 && [1, 4, 5].includes(i)) || (l === 2 && [0, 2, 3].includes(i))

export const STATSML: Exercise[] = [
  // ---------------- STATS ----------------
  {
    id: 'p-value-eli5', title: 'La p-value, simplement', cat: 'stats', level: 1,
    companies: ['Reddit', 'Microsoft', 'Netflix'],
    source: { label: 'Prepfully', url: 'https://prepfully.com/answers/p-value-explanation' },
    prompt: "Un test A/B donne p = 0,03. Que veut dire ce chiffre ?",
    en: 'Explain a p-value to a non-technical teammate.',
    hints: ["Imagine d'abord un monde où le changement ne fait rien.", 'La p-value se calcule dans ce monde-là.'],
    answer: { kind: 'choice', correct: 1, options: [
      '3 % de chance que H0 soit vraie',
      "Sans effet réel, on verrait un écart aussi grand 3 % du temps",
      "L'effet mesuré vaut 3 %",
      "97 % de chance que l'effet soit réel",
    ] },
    solution: "Si l'effet n'existait pas, un résultat aussi extrême arriverait 3 % du temps.",
    method: { name: 'Raisonner sous H0', tip: "Suppose « aucun effet », puis demande : à quel point mon résultat est-il surprenant ?" },
    steps: [
      { say: "Imagine un monde où le nouveau bouton ne change rien. C'est H0.", scene: big(['H0 :', 'RIEN'], 'b') },
      { say: 'Dans ce monde, on rejoue le test 1000 fois. Les écarts forment une cloche.', scene: bars(bell(15, 2.5), { caption: 'SI H0' }) },
      { say: 'Notre écart réel tombe tout au bout de la cloche.', scene: bars(bell(15, 2.5), { hl: [13, 14], caption: 'NOTRE ECART' }) },
      { say: 'p = la part de la cloche au moins aussi extrême. Ici 3 %. Petit = surprenant.', scene: big(['P=3%'], 'o') },
      { say: "Piège : ce n'est PAS la proba que H0 soit vraie.", scene: big(['PAS', 'P(H0)'], 'r') },
    ],
  },
  {
    id: 'ab-sample-size-peeking', title: 'Taille d’un test A/B', cat: 'stats', level: 2,
    companies: ['Meta'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/compute-sample-size-and-test-duration-correctly' },
    prompt: 'Conversion de base 10 %. Tu veux détecter +1 point (α = 5 %, puissance 80 %). Combien d’utilisateurs par groupe, environ ?',
    en: 'Compute the sample size and test duration for an A/B test. What goes wrong if you peek at results daily?',
    hints: ['Le bruit d’une conversion : σ² = p(1 − p).', 'Règle de pouce : n ≈ 16 σ² / δ².', 'Ici δ = 0,01.'],
    answer: { kind: 'number', value: 14400, tol: 1500 },
    solution: '≈ 14 400 par groupe (n ≈ 16 × 0,09 / 0,01²). Et pas de coup d’œil quotidien.',
    method: { name: 'Règle du 16σ²/δ²', tip: 'Effet deux fois plus petit → quatre fois plus d’utilisateurs.' },
    steps: [
      { say: 'Chaque visiteur est une pièce : il convertit (10 %) ou pas.', scene: space(10, 2, (i, j) => (j * 10 + i) % 10 === 3 ? 'o' : 'b', { caption: 'P = 10%' }) },
      { say: 'Le bruit d’une pièce : σ² = p(1 − p) = 0,09.', scene: big(['P(1-P)', '=0.09'], 'b') },
      { say: 'Pour voir δ = 0,01 dans ce bruit : 16 × 0,09 / 0,01².', scene: big(['16 X 0.09', '/ 0.01^2'], 'k', 1) },
      { say: 'Soit environ 14 400 utilisateurs par groupe.', scene: big(['14400'], 'o') },
      { say: 'Moitié moins d’effet → quatre fois plus de monde : δ est au carré.', scene: curve([{ f: x => 0.04 / (x + 0.2) ** 2, c: 'b' }], { caption: 'N SELON D', xlabel: 'EFFET' }) },
      { say: 'Piège : regarder chaque jour et s’arrêter dès p < 0,05. À force, on passe sous le seuil par hasard.', scene: curve([{ f: () => 0.1, c: 'r' }, { f: x => 0.4 + 0.38 * Math.sin(18 * x), c: 'k' }], { caption: 'PEEKING', xlabel: 'JOURS', dots: [[0.262, 0.02, 'r']] }) },
    ],
  },
  {
    id: 'simpsons-paradox', title: 'Le paradoxe de Simpson', cat: 'stats', level: 2,
    companies: ['Google'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/understand-simpsons-paradox-with-simple-examples' },
    prompt: 'Le traitement A gagne sur les petits calculs (93 % vs 87 %) ET sur les gros (73 % vs 69 %). Au total, B gagne (83 % vs 78 %). Pourquoi ?',
    en: "Explain Simpson's paradox with a numeric example.",
    hints: ['Regarde combien de patients chaque traitement a par groupe.', 'Les gros calculs guérissent moins, quel que soit le traitement.'],
    answer: { kind: 'choice', correct: 1, options: [
      'Une erreur de calcul',
      'A reçoit surtout les cas difficiles (gros calculs)',
      "L'échantillon est trop petit",
      'B a un effet global caché',
    ] },
    solution: 'A traite surtout des gros calculs : la taille du calcul est une variable confondante.',
    method: { name: 'Variable confondante', tip: 'Avant de comparer des totaux, vérifie que les groupes ont le même mélange.' },
    steps: [
      { say: 'A gagne dans chaque groupe : petits calculs à gauche, gros à droite.', scene: bars([93, 87, 73, 69], { hl: [0, 2], labels: ['A', 'B', 'A', 'B'], caption: 'PETIT GROS' }) },
      { say: 'Mais A soigne 263 gros calculs, B seulement 80.', scene: bars([263, 80], { hl: [0], labels: ['A', 'B'], caption: 'GROS CALCULS' }) },
      { say: 'Les gros calculs guérissent moins. Ils tirent la moyenne de A vers le bas.', scene: bars([78, 83], { hl: [1], labels: ['A', 'B'], caption: 'TOTAL' }) },
      { say: 'Le vrai coupable : la taille du calcul. Elle change le choix du soin ET la guérison.', scene: big(['TAILLE', '-> SOIN', '-> GUERISON'], 'o', 1) },
    ],
  },
  {
    id: 'clt', title: 'Le théorème central limite', cat: 'stats', level: 1,
    companies: ['Amazon'],
    source: { label: 'PracHub (listing)', url: 'https://prachub.com/interview-questions/explain-central-limit-theorem-and-its-limitations' },
    prompt: 'Un dé donne une distribution plate. Tu fais la moyenne de 30 dés, encore et encore. Quelle forme obtiens-tu ?',
    en: 'State the Central Limit Theorem and its limitations.',
    hints: ['Une moyenne extrême demande que TOUS les dés soient extrêmes.', "La moyenne d'un dé vaut 3,5."],
    answer: { kind: 'choice', correct: 1, options: ['Plate, comme un dé', 'Une cloche centrée sur 3,5', 'Une cloche centrée sur 1', 'En U'] },
    solution: 'Une cloche (loi normale) centrée sur 3,5, de plus en plus étroite quand n grandit.',
    method: { name: 'Moyennes → cloche', tip: 'Beaucoup de petits hasards indépendants s’additionnent en loi normale ; l’écart baisse en 1/√n.' },
    steps: [
      { say: 'Un dé : chaque face a 1 chance sur 6. Tout plat.', scene: bars([1, 1, 1, 1, 1, 1], { labels: ['1', '2', '3', '4', '5', '6'], caption: '1 DE' }) },
      { say: 'Moyenne de 2 dés : le milieu devient plus probable.', scene: bars([1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], { hl: [5], caption: '2 DES' }) },
      { say: 'Moyenne de 30 dés : une belle cloche autour de 3,5.', scene: bars(bell(15, 2.2), { hl: [7], caption: '30 DES' }) },
      { say: 'Limites : tirages indépendants, variance finie, et assez de données.', scene: big(['INDEPENDANT', 'VAR FINIE'], 'r', 1) },
    ],
  },
  {
    id: 'mle-coin', title: 'Maximum de vraisemblance', cat: 'stats', level: 1,
    companies: ['Classique', 'Amazon'],
    source: { label: 'PracHub (listing)', url: 'https://prachub.com/interview-questions/mean-and-variance-through-maximum-likelihood' },
    prompt: 'Une pièce donne 7 faces sur 10 lancers. Quelle est l’estimation du maximum de vraisemblance de p ?',
    en: "Derive the maximum likelihood estimate of a coin's bias after 7 heads in 10 flips.",
    hints: ['Vraisemblance : L(p) = p⁷ (1 − p)³.', 'Cherche le p qui rend L maximale.', 'Dérive log L, pose = 0.'],
    answer: { kind: 'number', value: 0.7 },
    solution: 'p̂ = 7/10 = 0,7.',
    method: { name: 'Maximiser le log', tip: 'Prends le log, dérive, pose = 0 : souvent, la fréquence observée.' },
    steps: [
      { say: 'On a vu 7 faces et 3 piles.', scene: coins('FFFFFFFPPP', { cols: 5, hl: [0, 1, 2, 3, 4, 5, 6], caption: '7 SUR 10' }) },
      { say: 'Pour chaque p, on calcule la chance de voir ça : L(p) = p⁷(1 − p)³.', scene: curve([{ f: x => x ** 7 * (1 - x) ** 3 / 0.0022236, c: 'b' }], { y1: 1.1, caption: 'L(P)', xlabel: 'P' }) },
      { say: 'Le sommet de la courbe est à p = 0,7.', scene: curve([{ f: x => x ** 7 * (1 - x) ** 3 / 0.0022236, c: 'b' }], { y1: 1.1, caption: 'SOMMET', xlabel: 'P', dots: [[0.7, 1, 'o']] }) },
      { say: 'Astuce : log L = 7 log p + 3 log(1 − p). Dérivée nulle → p = 7/10.', scene: big(['P=7/10'], 'o') },
    ],
  },

  // ---------------- ML ----------------
  {
    id: 'bias-variance', title: 'Biais ou variance ?', cat: 'ml', level: 1,
    companies: ['Reddit', 'Microsoft', 'Square'],
    source: { label: 'Prepfully', url: 'https://prepfully.com/answers/bias-variance-tradeoff' },
    prompt: 'Ton modèle fait 99 % en train et 70 % en test. Biais ou variance ?',
    en: 'What is the bias-variance tradeoff, and how have you seen it affect a model?',
    hints: ['Biais = se tromper pareil partout.', 'Variance = changer d’avis à chaque échantillon.', 'Grand écart train/test = ?'],
    answer: { kind: 'choice', correct: 1, options: ['Biais élevé (sous-apprentissage)', 'Variance élevée (sur-apprentissage)', 'Bruit irréductible', 'Tout va bien'] },
    solution: 'Variance élevée : il a appris par cœur. Régularise, simplifie ou ajoute des données.',
    method: { name: 'Compromis biais/variance', tip: 'Erreur = biais² + variance + bruit : on cherche le creux du U.' },
    steps: [
      { say: 'Biais : un archer qui vise toujours à côté. Variance : un archer qui tire partout.', scene: targets },
      { say: 'Modèle simple : biais haut. Modèle complexe : variance haute.', scene: curve([{ f: x => 0.8 * (1 - x) ** 2, c: 'b' }, { f: x => 0.8 * x ** 2, c: 'o' }], { caption: 'BIAIS VAR', xlabel: 'COMPLEXITE' }) },
      { say: 'L’erreur totale fait un U. Le meilleur modèle est au creux.', scene: curve([{ f: x => 0.8 * (1 - x) ** 2 + 0.8 * x ** 2 + 0.1, c: 'k' }], { caption: 'ERREUR', xlabel: 'COMPLEXITE', dots: [[0.5, 0.5, 'o']] }) },
      { say: '99 % en train, 70 % en test : il a appris par cœur. Variance trop haute.', scene: bars([99, 70], { hl: [1], labels: ['TRAIN', 'TEST'] }) },
    ],
  },
  {
    id: 'l1-vs-l2-sparsity', title: 'L1 vs L2 : pourquoi des zéros ?', cat: 'ml', level: 2,
    companies: ['Google'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/compare-logistic-regression-and-random-forest-in-limited-data-scenarios' },
    prompt: 'Pourquoi la régularisation L1 met des poids exactement à 0, et pas L2 ?',
    en: 'L1 vs L2 regularization: why does L1 produce sparse weights?',
    hints: ['Dessine |w1| + |w2| = c et w1² + w2² = c.', 'Où la perte touche-t-elle la forme en premier ?'],
    answer: { kind: 'choice', correct: 0, options: ['Le losange L1 a des coins sur les axes', 'L2 est une pénalité plus forte', 'L1 est plus rapide à calculer', 'L2 ignore les petits poids'] },
    solution: 'La contrainte L1 a des coins sur les axes : la solution tombe souvent sur un coin, donc un poids = 0.',
    method: { name: 'Géométrie des contraintes', tip: 'La solution touche la contrainte ; un coin sur un axe = un poids nul.' },
    steps: [
      { say: 'L2 : les poids doivent rester dans un cercle. L1 : dans un losange.', scene: geo('l1', false) },
      { say: 'La perte forme des ellipses autour de son minimum. On les agrandit jusqu’à toucher la forme.', scene: geo('l1', true) },
      { say: 'Le losange a des coins pointus sur les axes. On touche souvent un coin → un poids = 0.', scene: geo('l1', true) },
      { say: 'Le cercle est rond : on le touche n’importe où. Les poids rétrécissent sans s’annuler.', scene: geo('l2', true) },
      { say: 'Autre vue : L1 pousse vers 0 avec une force constante. Pour L2, la force s’éteint près de 0.', scene: curve([{ f: x => Math.abs(x - 0.5) * 1.6 + 0.05, c: 'o' }, { f: x => ((x - 0.5) * 2) ** 2 * 0.8 + 0.05, c: 'b' }], { caption: 'L1 VS L2', xlabel: 'POIDS' }) },
    ],
  },
  {
    id: 'precision-recall-imbalanced', title: 'Le piège de l’accuracy', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: '1 fraude sur 100 transactions. Un modèle répond toujours « pas fraude ». Quelle est son accuracy ?',
    en: 'Precision, recall, F1: is accuracy a good metric on imbalanced data?',
    hints: ['Compte les bonnes réponses sur 100 cas.', 'Et combien de fraudes attrape-t-il ?'],
    answer: { kind: 'number', value: 0.99 },
    solution: '99 %… et 0 fraude trouvée. Regarde précision et rappel.',
    method: { name: 'Regarder la classe rare', tip: 'Données déséquilibrées : précision et rappel, pas l’accuracy.' },
    steps: [
      { say: '100 transactions. Une seule fraude (en rouge).', scene: space(20, 5, (i, j) => (j * 20 + i === 57 ? 'r' : 'b'), { caption: '1 SUR 100' }) },
      { say: 'Il dit toujours « OK » : 99 bonnes réponses. Accuracy 99 %. Fraudes trouvées : 0.', scene: big(['ACC = 99%', 'RAPPEL = 0%'], 'k', 1) },
      { say: 'Un vrai modèle lève 4 alertes, dont 1 vraie fraude (vert). Précision 1/4, rappel 1/1.', scene: space(20, 5, (i, j) => { const k = j * 20 + i; return k === 57 ? 'g' : [12, 33, 81].includes(k) ? 'o' : null }, { caption: 'P=1/4 R=1/1' }) },
      { say: 'Rater une fraude coûte cher : on vise d’abord le rappel.', scene: big(['RAPPEL'], 'o') },
    ],
  },
  {
    id: 'overfitting-cv', title: 'Surapprentissage et k-fold', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: 'En cross-validation 5-fold, combien de fois chaque point sert-il à l’entraînement ?',
    en: 'What is overfitting, and how does k-fold cross-validation work?',
    hints: ['On entraîne 5 modèles.', 'Chaque point est en test une seule fois.'],
    answer: { kind: 'number', value: 4, tol: 0 },
    solution: '4 fois : chaque morceau sert de test une fois et d’entraînement les 4 autres.',
    method: { name: 'Tourner le jeu de test', tip: 'Chaque morceau sert de test une fois ; on fait la moyenne des scores.' },
    steps: [
      { say: 'Surapprendre : la courbe passe par tous les points, même le bruit.', scene: curve([{ f: wiggle, c: 'r' }], { dots: dotsB, caption: 'PAR COEUR' }) },
      { say: 'Un modèle plus simple rate un peu chaque point, mais prédit mieux les nouveaux.', scene: curve([{ f: x => 0.3 + 0.4 * x, c: 'g' }], { dots: dotsB, caption: 'SIMPLE' }) },
      { say: 'Pour le mesurer sans tricher : on coupe les données en 5 morceaux et on fait 5 tours.', scene: space(5, 5, (i, j) => (i === j ? 'o' : 'b'), { size: 3, caption: 'TEST=ORANGE' }) },
      { say: 'Chaque tour : 4 morceaux pour apprendre, 1 pour tester. Chaque point apprend 4 fois.', scene: big(['4 FOIS'], 'o') },
      { say: 'On fait la moyenne des 5 scores : une estimation honnête.', scene: bars([82, 79, 85, 80, 81], { labels: ['1', '2', '3', '4', '5'], caption: 'MOY 81%' }) },
    ],
  },
  {
    id: 'attention-sqrt-dk', title: 'Pourquoi diviser par √d_k ?', cat: 'ml', level: 2,
    companies: ['Amazon'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/explain-attention-and-transformers' },
    prompt: 'Dans l’attention, pourquoi divise-t-on QKᵀ par √d_k ?',
    en: 'Derive scaled dot-product attention. Why the scaling factor?',
    hints: ['q·k est une somme de d_k produits.', 'Variance d’une somme de d_k termes de variance 1 ?', 'Que fait la softmax de très grands nombres ?'],
    answer: { kind: 'choice', correct: 0, options: ['Sinon la softmax sature et les gradients meurent', 'Pour que les poids somment à 1', 'Pour accélérer le calcul', 'Pour éviter les scores négatifs'] },
    solution: 'q·k a une variance d_k ; diviser par √d_k la ramène à 1, la softmax ne sature pas.',
    method: { name: 'Garder la variance à 1', tip: 'Une somme de d termes a une variance d : divise par √d.' },
    steps: [
      { say: 'q·k additionne d_k produits au hasard. Avec d_k = 64, la variance vaut 64.', scene: big(['VAR=DK', '=64'], 'k') },
      { say: 'Scores énormes → la softmax donne tout à un seul mot.', scene: bars(sm(ATT.map(x => x * 8)), { hl: [0], caption: 'SANS /8' }) },
      { say: 'Softmax saturée = zone plate : gradient presque nul, le modèle n’apprend plus.', scene: curve([{ f: x => 1 / (1 + Math.exp(-14 * (x - 0.5))), c: 'b' }], { caption: 'ZONE PLATE', dots: [[0.08, 0.003, 'r'], [0.92, 0.997, 'r']] }) },
      { say: 'On divise par √64 = 8 : variance 1, softmax douce, gradients vivants.', scene: bars(sm(ATT), { hl: [0], caption: 'AVEC /8' }) },
    ],
  },
  {
    id: 'dropout', title: 'Le dropout', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'alexeygrigorev/data-science-interviews', url: 'https://github.com/alexeygrigorev/data-science-interviews/blob/master/theory.md' },
    prompt: 'Dropout p = 0,5 pendant l’entraînement. Que fait-on à l’inférence ?',
    en: 'What is dropout, why does it work, and how does it behave at inference?',
    hints: ['À l’inférence, on veut une prédiction stable.', 'La moyenne des activations doit rester la même.'],
    answer: { kind: 'choice', correct: 0, options: [
      'Tous les neurones actifs, sorties remises à l’échelle',
      'On éteint toujours 50 % des neurones',
      'On retire la couche de dropout et ses neurones',
      'Un masque différent à chaque prédiction',
    ] },
    solution: 'Tout est allumé ; l’échelle est compensée (en général déjà à l’entraînement, « inverted dropout »).',
    method: { name: 'Ensemble implicite', tip: 'Dropout = entraîner plein de sous-réseaux, puis prendre leur moyenne.' },
    steps: [
      { say: 'Un réseau normal : tous les neurones participent.', scene: net([4, 6, 6, 2]) },
      { say: 'Dropout : à chaque pas, on éteint la moitié des neurones au hasard.', scene: net([4, 6, 6, 2], { dim: maskA }) },
      { say: 'Au pas suivant, d’autres. Aucun neurone ne peut compter sur un voisin précis.', scene: net([4, 6, 6, 2], { dim: maskB }) },
      { say: 'À l’inférence : tout est allumé, échelle ajustée. C’est la moyenne de tous ces sous-réseaux.', scene: net([4, 6, 6, 2], { flow: true }) },
    ],
  },
  {
    id: 'llm-temperature', title: 'La température d’un LLM', cat: 'ml', level: 1,
    companies: ['Cohere'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/implement-greedy-top-k-and-top-p-decoding-in-numpy-for-a-toy-language-model' },
    prompt: 'On divise les logits par la température T avant la softmax. Que se passe-t-il quand T → 0 ?',
    en: 'Explain temperature in LLM sampling and how it interacts with top-k / top-p. Implement them.',
    hints: ['Diviser par un petit T agrandit les écarts.', 'Softmax de grands écarts ?'],
    answer: { kind: 'choice', correct: 0, options: ['Toujours le mot le plus probable (greedy)', 'Un mot tiré uniformément', 'Aucun changement', 'Des phrases plus longues'] },
    solution: 'T → 0 : la distribution devient un pic, on prend toujours le meilleur mot (greedy).',
    method: { name: 'Aiguiser ou aplatir', tip: 'T < 1 aiguise, T > 1 aplatit ; top-k / top-p coupent la traîne.' },
    steps: [
      { say: 'Le modèle donne un score par mot. La softmax les change en probas.', scene: bars(sm(LOGITS), { hl: [0], caption: 'T = 1' }) },
      { say: 'T = 0,2 : les écarts explosent, le premier mot prend presque tout.', scene: bars(sm(LOGITS.map(x => x / 0.2)), { hl: [0], caption: 'T = 0.2' }) },
      { say: 'T = 2 : tout s’aplatit. Plus de surprises… et plus d’erreurs.', scene: bars(sm(LOGITS.map(x => x / 2)), { hl: [0], caption: 'T = 2' }) },
      { say: 'Top-p 0,9 : on garde les meilleurs mots jusqu’à 90 % de proba, on coupe la traîne.', scene: bars(sm(LOGITS), { hl: [0, 1, 2, 3], caption: 'TOP-P 0.9' }) },
    ],
  },
  {
    id: 'kv-cache', title: 'Le KV cache', cat: 'ml', level: 2,
    companies: ['OpenAI'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/explain-kv-cache-in-transformer-inference' },
    prompt: 'En génération, que garde le KV cache, et pourquoi ça accélère ?',
    en: 'What does the KV cache store, and why does it speed up autoregressive decoding?',
    hints: ['Le token 100 regarde les tokens 1 à 99.', 'Les K, V d’un ancien token changent-ils ?'],
    answer: { kind: 'choice', correct: 0, options: [
      'Les K et V des tokens passés, pour ne pas les recalculer',
      'Les Q de tous les tokens passés',
      'Les poids du modèle en mémoire rapide',
      'Le texte déjà généré',
    ] },
    solution: 'Les clés et valeurs des tokens passés : avec le masque causal elles ne changent plus, on les réutilise.',
    method: { name: 'Ne pas recalculer', tip: 'Ce qui ne change plus se met en cache : on échange du calcul contre de la mémoire.' },
    steps: [
      { say: 'Chaque nouveau mot (une ligne) doit regarder tous les mots d’avant : leurs K et V.', scene: space(8, 8, (i, j) => (i <= j ? 'b' : null), { size: 2 }) },
      { say: 'Sans cache : à chaque pas, on recalcule K et V de tout le passé. Tout ce triangle orange.', scene: space(8, 8, (i, j) => (i <= j ? 'o' : null), { size: 2 }) },
      { say: 'Avec cache : les anciens K, V ne bougent plus. On les relit (bleu), on calcule juste le nouveau.', scene: space(8, 8, (i, j) => (i === j ? 'o' : i < j ? 'b' : null), { size: 2 }) },
      { say: 'Résultat : beaucoup plus rapide, mais le cache grossit avec le contexte et occupe la mémoire GPU.', scene: big(['PLUS VITE', 'PLUS DE RAM'], 'o', 1) },
    ],
  },
  {
    id: 'rlhf-vs-dpo', title: 'RLHF vs DPO', cat: 'ml', level: 3,
    companies: ['Mistral AI'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/compare-reward-model-rlhf-and-direct-preference-optimization' },
    prompt: 'RLHF classique vs DPO : quelle est la grande différence ?',
    en: 'Compare reward-model RLHF with Direct Preference Optimization: data, objective, reference regularization.',
    hints: ['Les deux utilisent des paires « A meilleure que B ».', 'RLHF a 2 étapes. Et DPO ?'],
    answer: { kind: 'choice', correct: 0, options: [
      'DPO apprend direct sur les paires, sans modèle de récompense ni RL',
      'DPO n’a pas besoin de données de préférence',
      'RLHF n’utilise pas de modèle de référence',
      'DPO entraîne un modèle de récompense plus gros',
    ] },
    solution: 'DPO saute le modèle de récompense et le RL : une simple perte sur les paires, avec le même ancrage à une référence.',
    method: { name: 'Supprimer l’intermédiaire', tip: 'DPO réécrit l’objectif RLHF en une perte de classification sur les paires.' },
    steps: [
      { say: 'Mêmes données au départ : pour une question, la réponse A est préférée à B.', scene: big(['A > B'], 'o') },
      { say: 'RLHF : 1) entraîner un juge (modèle de récompense), 2) optimiser le LLM contre lui avec du RL (PPO).', scene: pipe([['DATA', 'JUGE', 'PPO']]) },
      { say: 'DPO : le juge est caché dans le modèle lui-même. Une seule perte, directement sur les paires.', scene: pipe([['DATA', 'JUGE', 'PPO'], ['DATA', 'DPO']]) },
      { say: 'Dans les deux cas, on reste proche d’un modèle de référence (pénalité KL) pour ne pas dériver.', scene: big(['RESTE', 'PROCHE'], 'k') },
    ],
  },
]
