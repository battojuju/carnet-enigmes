import type { Exercise } from '../lib/types'
import {
  type Scene, type Ink, bars, big, coins, curve, scatter, space, balls, crowd, layer, caption, person, prog, count, rng,
} from '../lib/pixel'

// ---------- small helpers ----------
const bell = (n: number, w: number) =>
  Array.from({ length: n }, (_, i) => Math.round(4 + 100 * Math.exp(-(((i - (n - 1) / 2) / w) ** 2) / 2)))
const gauss = (m: number, s: number, h: number) => (x: number) => h * Math.exp(-(((x - m) / s) ** 2) / 2)

// Noisy linear cloud in unit coords: y ≈ a + b x
const cloud = (seed: number, n: number, a: number, b: number, noise: number, c?: Ink): [number, number, Ink?][] => {
  const r = rng(seed)
  return Array.from({ length: n }, () => {
    const x = 0.05 + 0.9 * r()
    return [x, Math.min(0.97, Math.max(0.03, a + b * x + (r() - 0.5) * noise)), c]
  })
}

// ---------- local scenes ----------

/** Stacked 95% intervals around a true mean (orange vertical line). Index 7 misses it. */
const CI_C = [22, 26, 24, 20, 27, 23, 25, 33, 21, 24, 26]
const cis = (n: number): Scene => (g, t) => {
  g.rect(24, 0, 1, 22, 'o')
  const k = count(t, n, 0.15)
  for (let i = 0; i < k; i++) {
    const c = CI_C[i], y = 1 + i * 2
    g.rect(c - 6, y, 13, 1, Math.abs(c - 24) > 6 ? 'r' : 'b'); g.cell(c, y, 'k')
  }
}

/** Top view of a bomber. mode: bullet holes, engines lost (red) or armour (green) */
const HOLES: [number, number][] = [
  [22, 4], [24, 6], [25, 9], [21, 10], [23, 19], [25, 21], [22, 17], [24, 15], [12, 13], [15, 12],
  [30, 14], [33, 12], [8, 9], [9, 17], [35, 13], [18, 14], [23, 22], [8, 15],
]
const plane = (mode: 'holes' | 'lost' | 'armor'): Scene => (g, t) => {
  g.rect(6, 12, 36, 3, 'm'); g.rect(42, 13, 2, 1, 'm') // fuselage + nose
  g.rect(21, 3, 6, 21, 'm') // wings
  g.rect(7, 8, 3, 11, 'm') // tail
  const eng: Ink = mode === 'holes' ? 'k' : mode === 'lost' ? 'r' : 'g'
  g.rect(27, 7, 3, 3, eng); g.rect(27, 17, 3, 3, eng)
  if (mode === 'armor') g.rect(38, 12, 4, 3, 'g') // cockpit
  const n = mode === 'holes' ? count(t, HOLES.length, 0.08) : HOLES.length
  HOLES.slice(0, n).forEach(([x, y]) => g.cell(x, y, 'r'))
}

/** Ice cream vs drownings: direct (?) link, or heat as the common cause */
const dag = (conf: boolean): Scene => (g, t) => {
  g.text('GLACE', 2, 21, 'b'); g.text('NOYADE', 24, 21, 'b')
  if (!conf) {
    const p = prog(t, 0, 0.6)
    g.line(11, 19, 23, 12, 'r', p); g.line(23, 12, 35, 19, 'r', p)
    if (t > 0.8) g.text('?', 22, 5, 'r', 1)
  } else {
    g.ctext('CHALEUR', 2, 'o')
    const p = prog(t, 0.3, 0.6)
    g.line(23, 8, 11, 19, 'o', p); g.line(25, 8, 35, 19, 'o', p)
  }
}

/** Two regression lines on the same cloud: Y on X (orange, flatter) and X on Y (green, steeper) */
const RPTS = cloud(5, 30, 0.165, 0.67, 0.35)
const twoLines: Scene = layer(
  scatter(RPTS, { line: [0.165, 0.67] }),
  (g, t) => { if (t > 2.6) g.line(5 + 0.165 * 39, 22, 5 + 0.835 * 39, 3, 'g', prog(t, 2.6, 0.8)) },
)

/** SRM: deviations from the expected 100K per arm */
const srm: Scene = (g, t) => {
  g.text('100K', 1, 11, 'm'); g.rect(17, 13, 28, 1, 'k')
  const h = Math.round(8 * prog(t, 0, 1))
  g.rect(20, 14, 8, h, 'r'); g.rect(32, 13 - h, 8, h, 'b')
  g.text('C', 23, 22, 'k'); g.text('T', 35, 0, 'k')
}

/** Cluster randomisation: 6 boxes of 4 people, each box all treated (orange) or all control (blue) */
const clusters: Scene = (g, t) => {
  const pos = [[3, 1], [18, 1], [33, 1], [3, 14], [18, 14], [33, 14]]
  const arm: Ink[] = ['o', 'b', 'b', 'b', 'o', 'o']
  pos.forEach(([x, y], k) => {
    if (t < k * 0.2) return
    g.frame(x, y, 12, 11, arm[k])
    for (const [dx, dy] of [[2, 2], [7, 2], [2, 6], [7, 6]]) person(g, x + dx, y + dy, arm[k])
  })
}

// Bagging: 3 wobbly models (muted) and their average (orange)
const wob = (k: number) => (x: number) => 0.5 + 0.25 * Math.sin(6 * x) + 0.18 * Math.sin(23 * x + k * 2.1)
const avg = (x: number) => (wob(0)(x) + wob(1)(x) + wob(2)(x)) / 3

// Regression to the mean: p95 cohort drops from 12 to 6, p50 stays near 2
const p95 = (x: number) => (x < 0.07 ? 12 : 6)
const flat2 = () => 2

export const STATS2: Exercise[] = [
  {
    id: 'ci-95-meaning', title: 'Que veut dire « 95 % » ?', cat: 'stats', level: 1,
    companies: ['Classique'],
    source: { label: 'Chip Huyen, ML Interviews', url: 'https://huyenchip.com/ml-interviews-book/contents/5.2.2-stats.html' },
    prompt: "On pèse 100 chiots. L'intervalle de confiance à 95 % du poids moyen est [0,9 ; 1,1] kg. Quelle phrase est vraie ?",
    en: 'We examine 100 newborn puppies; the 95% CI for their average weight is [0.9, 1.1]. Which statement is true?',
    hints: ['Le 95 % parle de la méthode, pas d’un chiot.', 'Refais l’expérience 100 fois : combien d’intervalles contiennent la vraie moyenne ?'],
    answer: { kind: 'choice', correct: 2, options: [
      'Un chiot au hasard a 95 % de chances de peser 0,9 à 1,1 kg',
      'La moyenne de 100 autres chiots a 95 % de chances d’y tomber',
      'On est confiant à 95 % que l’intervalle contient la vraie moyenne',
      '95 % des chiots pèsent entre 0,9 et 1,1 kg',
    ] },
    solution: '95 % des intervalles construits ainsi contiennent la vraie moyenne : c’est une confiance dans la méthode.',
    method: { name: 'Répéter l’expérience', tip: 'Imagine refaire l’échantillon mille fois : que ferait la méthode en moyenne ?' },
    steps: [
      { say: 'Nos 100 chiots donnent un intervalle (bleu). La vraie moyenne (orange) reste inconnue.', scene: layer(cis(1), caption('0.9 - 1.1', 'k', 22)) },
      { say: 'Avec 100 autres chiots, on aurait un autre intervalle. Puis un autre, et encore un autre.', scene: cis(11) },
      { say: 'Environ 95 % de ces intervalles attrapent la vraie moyenne. De temps en temps, un la rate (rouge).', scene: layer(cis(11), caption('RATE: 1/20', 'r', 22)) },
      { say: 'Piège : le poids d’UN chiot varie bien plus (gris) que la moyenne (bleu).', scene: curve([{ f: gauss(0.5, 0.2, 0.45), c: 'm' }, { f: gauss(0.5, 0.04, 0.95), c: 'b' }], { xlabel: 'POIDS' }) },
      { say: 'Bonne réponse : confiant à 95 % que [0,9 ; 1,1] contient la vraie moyenne.', scene: big(['95%'], 'g') },
    ],
  },
  {
    id: 'standard-error-x100', title: 'Diviser l’erreur-type par 10', cat: 'stats', level: 1,
    companies: ['Google'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/estimate-population-mean-and-conversion-rate-accurately' },
    prompt: 'Avec n utilisateurs, ta moyenne a une erreur-type de 0,1. Par combien multiplier n pour descendre à 0,01 ?',
    en: 'What sample size would you need to achieve a standard error of 0.01 instead of 0.1?',
    hints: ['Erreur-type = σ / √n.', 'n est sous une racine carrée.', 'Erreur ÷ k demande n × k².'],
    answer: { kind: 'number', value: 100, tol: 0 },
    solution: 'SE = σ/√n : pour la diviser par 10, il faut 10² = 100 fois plus de données.',
    method: { name: 'Loi en racine de n', tip: 'L’erreur baisse en 1/√n : précision × k coûte n × k².' },
    steps: [
      { say: 'L’erreur-type mesure combien la moyenne bouge d’un échantillon à l’autre : σ/√n.', scene: curve([{ f: gauss(0.5, 0.15, 0.6), c: 'b' }], { caption: 'SE = 0.1' }) },
      { say: 'n est sous une racine : 4 fois plus de monde divise l’erreur seulement par 2.', scene: curve([{ f: x => 0.2 / Math.sqrt(x), c: 'b' }], { caption: 'SE SELON N', xlabel: 'N', dots: [[0.16, 0.5, 'o'], [0.64, 0.25, 'o']] }) },
      { say: 'On veut une cloche 10 fois plus étroite : erreur ÷ 10.', scene: curve([{ f: gauss(0.5, 0.15, 0.4), c: 'm' }, { f: gauss(0.5, 0.015, 0.95), c: 'o' }], { caption: 'SE = 0.01' }) },
      { say: 'Il faut donc 10² = 100 fois plus d’utilisateurs.', scene: big(['X100'], 'o') },
    ],
  },
  {
    id: 'survivorship-bias-planes', title: 'Les avions qui rentrent', cat: 'stats', level: 1,
    companies: ['Classique'],
    source: { label: 'kojino/120-Data-Science-Interview-Questions', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/statistical-inference.md' },
    prompt: 'Les bombardiers qui rentrent sont criblés de trous sur les ailes et le fuselage, presque jamais sur les moteurs. Où ajouter du blindage ?',
    en: 'What is selection bias? (Classic follow-up: WWII bombers come back with holes on wings and fuselage. Where do you add armour?)',
    hints: ['Quels avions ne sont pas dans les données ?', 'Un avion touché au moteur revient-il ?'],
    answer: { kind: 'choice', correct: 0, options: ['Sur les moteurs', 'Sur les ailes', 'Sur le fuselage', 'Partout pareil'] },
    solution: 'Sur les moteurs : les avions touchés là ne sont jamais rentrés. C’est le biais du survivant.',
    method: { name: 'Biais du survivant', tip: 'Demande-toi qui manque dans tes données, et pourquoi.' },
    steps: [
      { say: 'On note chaque trou sur les avions revenus. Ailes et fuselage sont criblés.', scene: plane('holes') },
      { say: 'Mais on ne voit que les avions rentrés (vert). Les abattus (rouge) manquent aux données.', scene: balls(['g', 'g', 'g', 'g', 'g', 'g', 'r', 'r', 'r', 'r'], { cols: 10, caption: 'RENTRES 6/10', every: 0.15 }) },
      { say: 'Les avions touchés au moteur ne sont jamais revenus. Voilà pourquoi on n’y voit aucun trou.', scene: plane('lost') },
      { say: 'Blinde là où les survivants n’ont PAS de trous : les moteurs (et le cockpit).', scene: plane('armor') },
    ],
  },
  {
    id: 'confounder-ice-cream', title: 'Glaces et noyades', cat: 'stats', level: 1,
    companies: ['Classique'],
    source: { label: 'PracHub (listing)', url: 'https://prachub.com/interview-questions/how-can-a-lurking-or-confounding-variable-produce-a-misleading-correlation' },
    prompt: 'Les semaines où l’on vend plus de glaces, il y a plus de noyades (r = 0,9). Pourquoi ?',
    en: 'How can a lurking or confounding variable produce a misleading correlation?',
    hints: ['Interdire les glaces sauverait-il des nageurs ?', 'Qu’est-ce qui fait monter les deux en été ?'],
    answer: { kind: 'choice', correct: 1, options: [
      'Manger une glace fait couler',
      'La chaleur fait monter les deux',
      'Les noyades donnent envie de glace',
      'Pur hasard',
    ] },
    solution: 'La chaleur est une variable confondante : elle fait vendre des glaces ET fait nager plus de monde.',
    method: { name: 'Variable confondante', tip: 'Avant de conclure à une cause, cherche ce qui fait bouger les deux variables.' },
    steps: [
      { say: 'Chaque point est une semaine. Plus de glaces, plus de noyades.', scene: scatter(cloud(9, 24, 0.1, 0.8, 0.25), { line: [0.1, 0.8] }) },
      { say: 'Les glaces causent-elles les noyades ? Interdire les glaces ne sauverait personne.', scene: dag(false) },
      { say: 'Le vrai moteur : la chaleur. Elle fait vendre des glaces ET aller nager.', scene: dag(true) },
      { say: 'À température égale (froid bleu, chaud orange), le lien disparaît presque.', scene: scatter([...cloud(3, 12, 0.25, 0, 0.2).map(([x, y]): [number, number, Ink] => [x * 0.4, y, 'b']), ...cloud(4, 12, 0.7, 0, 0.2).map(([x, y]): [number, number, Ink] => [0.55 + x * 0.4, y, 'o'])]) },
    ],
  },
  {
    id: 'false-discovery-power', title: 'Combien de faux gagnants ?', cat: 'stats', level: 2,
    companies: ['Classique'],
    source: { label: 'kojino/120-Data-Science-Interview-Questions', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/statistical-inference.md' },
    prompt: 'Sur 100 idées testées, 20 marchent vraiment. α = 5 %, puissance 80 %. Parmi les tests « significatifs », quelle part est un faux positif ?',
    en: 'What is the difference between Type I and Type II errors? (Follow-up: with α = 5%, 80% power and 20% true ideas, what share of significant results are false?)',
    hints: ['Raisonne sur 100 idées concrètes.', 'Vrais gagnants : 80 % de 20.', 'Faux gagnants : 5 % de 80.'],
    answer: { kind: 'number', value: 0.2, tol: 0.01 },
    solution: '16 vrais gagnants + 4 faux : 4/20 = 20 % des « victoires » sont fausses.',
    method: { name: 'Penser en effectifs', tip: 'Remplace les probas par 100 cas concrets, puis compte.' },
    steps: [
      { say: '100 idées : 20 marchent vraiment (en haut, vert), 80 ne font rien (gris).', scene: space(20, 5, (_, j) => (j === 0 ? 'g' : 'm')) },
      { say: 'Puissance 80 % : on détecte 16 des 20. Les 4 ratées (rouge) = erreurs de type II.', scene: space(20, 5, (i, j) => (j === 0 ? (i < 16 ? 'g' : 'r') : 'm')) },
      { say: 'α = 5 % : 4 des 80 idées nulles sortent « gagnantes » (orange). Erreurs de type I.', scene: space(20, 5, (i, j) => (j === 0 ? (i < 16 ? 'g' : 'r') : [[3, 1], [14, 2], [8, 3], [17, 4]].some(([a, b]) => a === i && b === j) ? 'o' : 'm')) },
      { say: 'Gagnants : 16 vrais + 4 faux. Part de faux : 4/20 = 20 %.', scene: bars([16, 4], { hl: [1], labels: ['VRAI', 'FAUX'] }) },
    ],
  },
  {
    id: 'multiple-testing-bonferroni', title: '20 tests, 1 faux gagnant', cat: 'stats', level: 2,
    companies: ['Classique'],
    source: { label: 'kojino/120-Data-Science-Interview-Questions', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/statistical-inference.md' },
    prompt: 'Tu testes 20 variantes qui n’ont aucun effet, chacune au seuil α = 5 %. Proba d’au moins un faux positif ?',
    en: 'How would you run an A/B test for many variants, say 20 or more?',
    hints: ['Calcule plutôt la proba que tout reste muet.', 'Un test reste muet avec proba 0,95.', '1 − 0,95²⁰.'],
    answer: { kind: 'number', value: 0.64, tol: 0.01 },
    solution: '1 − 0,95²⁰ ≈ 64 %. Correction de Bonferroni : seuil 5 %/20 = 0,25 % par test.',
    method: { name: 'Passer par le complémentaire', tip: '« Au moins un » = 1 − « aucun ».' },
    steps: [
      { say: '20 variantes, aucune ne marche. Chaque test reste muet avec proba 0,95.', scene: space(10, 2, () => 'b', { caption: '20 TESTS' }) },
      { say: 'Tous muets : 0,95²⁰ ≈ 0,36. Donc au moins une fausse alerte : 64 %.', scene: curve([{ f: x => 1 - 0.95 ** (40 * x), c: 'b' }], { caption: 'P(>=1 FAUX)', xlabel: 'TESTS', dots: [[0.5, 0.64, 'o']] }) },
      { say: 'Voilà comment on « trouve » une variante gagnante par pur hasard.', scene: space(10, 2, (i, j) => (i === 6 && j === 1 ? 'o' : 'b'), { caption: 'FAUX +' }) },
      { say: 'Bonferroni : seuil 5 %/20 = 0,25 % par test. Le risque global repasse sous 5 %.', scene: big(['5%/20', '0.25%'], 'g') },
    ],
  },
  {
    id: 'regression-to-mean', title: 'Les gros partageurs se calment', cat: 'stats', level: 2,
    companies: ['Meta'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/analyze-regression-to-mean-in-heavy-tailed-shares' },
    prompt: 'En moyenne, 2 partages par jour. Le groupe « p95 » en a fait 12 au jour 1. Corrélation d’un jour à l’autre : 0,4. Combien en attendre au jour 2 ?',
    en: 'Form Day-1 cohorts at p50 and p95 of daily shares per user and track them 14 days. How will each cohort mean evolve?',
    hints: ['Un jour extrême = vrai niveau + chance.', 'On ne garde que 40 % de l’écart à la moyenne.', '2 + 0,4 × (12 − 2).'],
    answer: { kind: 'number', value: 6, tol: 0.1 },
    solution: '2 + 0,4 × (12 − 2) = 6 : le groupe retombe vers la moyenne sans que rien n’ait changé.',
    method: { name: 'Régression vers la moyenne', tip: 'Prévision = moyenne + corrélation × écart observé.' },
    steps: [
      { say: 'Jour 1 : on prend ceux qui ont beaucoup partagé, dans la queue (orange). Une part est de la chance.', scene: bars([30, 22, 15, 10, 7, 5, 3, 2, 1, 1], { hl: [7, 8, 9], caption: 'PARTAGES J1' }) },
      { say: 'La chance ne se répète pas. Seule la part durable reste : 40 % de l’écart.', scene: curve([{ f: flat2, c: 'm' }, { f: p95, c: 'o' }], { y1: 14, caption: 'GROUPE P95', xlabel: 'JOURS' }) },
      { say: 'Écart 12 − 2 = 10. On garde 0,4 × 10 = 4. Jour 2 : 6.', scene: big(['2+0.4X10', '= 6'], 'o', 1) },
      { say: 'Le groupe p50 (bleu) bouge à peine. Personne n’a changé : c’est la régression vers la moyenne.', scene: curve([{ f: x => 2.2 - (x < 0.07 ? 0 : 0.2), c: 'b' }, { f: p95, c: 'o' }], { y1: 14, caption: 'P95 VS P50', xlabel: 'JOURS' }) },
    ],
  },
  {
    id: 'r2-two-slopes', title: 'Deux pentes, un R²', cat: 'stats', level: 2,
    companies: ['Citadel'],
    source: { label: 'PracHub (listing)', url: 'https://prachub.com/interview-questions/relate-y-on-x-and-x-on-y-coefficients' },
    prompt: 'Régresser Y sur X donne une pente de 0,9. Régresser X sur Y donne une pente de 0,5. Que vaut le R² ?',
    en: 'Relate the slope of Y-on-X to the slope of X-on-Y. How do they connect to R²?',
    hints: ['Pente de Y sur X : r · σy/σx.', 'Pente de X sur Y : r · σx/σy.', 'Multiplie les deux.'],
    answer: { kind: 'number', value: 0.45, tol: 0.005 },
    solution: 'b₁ × b₂ = r² = R² = 0,9 × 0,5 = 0,45.',
    method: { name: 'Faire disparaître les σ', tip: 'Multiplie ou divise deux formules pour que les inconnues s’annulent.' },
    steps: [
      { say: 'Y sur X : la droite, en orange. Sa pente vaut r · σy/σx.', scene: scatter(RPTS, { line: [0.165, 0.67] }) },
      { say: 'X sur Y : une autre droite (verte), plus raide. Sa pente vaut r · σx/σy.', scene: twoLines },
      { say: 'On multiplie les deux pentes : les σ s’annulent, il reste r².', scene: big(['B1 X B2', '= R^2'], 'k', 1) },
      { say: 'En régression simple, R² = r². Donc R² = 0,9 × 0,5 = 0,45.', scene: big(['0.45'], 'o') },
    ],
  },
  {
    id: 'bootstrap-variance', title: 'Le bootstrap réduit-il la variance ?', cat: 'stats', level: 2,
    companies: ['Google'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/can-bootstrap-help-reduce-variance' },
    prompt: 'Tu rééchantillonnes tes n données 1 000 fois avec remise (bootstrap). Est-ce que ça réduit la variance de ta moyenne ?',
    en: 'Can bootstrap help reduce variance?',
    hints: ['Chaque rééchantillon ne contient que tes n points.', 'Aucune information nouvelle n’entre.', 'Le bagging, lui, moyenne des modèles.'],
    answer: { kind: 'choice', correct: 0, options: [
      'Non : il mesure la variance, il ne la réduit pas',
      'Oui : on a 1 000 fois plus de données',
      'Oui, d’un facteur √1000',
      'Seulement si n est petit',
    ] },
    solution: 'Non : le bootstrap estime l’erreur-type. Le bagging (moyenne de modèles instables) peut, lui, réduire la variance.',
    method: { name: 'Mesurer ≠ réduire', tip: 'Rééchantillonner simule d’autres échantillons : on voit l’incertitude, on ne la supprime pas.' },
    steps: [
      { say: 'Bootstrap : on tire n points AVEC remise dans nos n points. Certains reviennent, d’autres manquent.', scene: balls(['k', 'o', 'b', 'y', 'g', 'r', 'm', 'o', 'o', 'b', 'g', 'g', 'g', 'm'], { cols: 7, caption: '4 SUR 7', every: 0.15 }) },
      { say: 'On recalcule la moyenne 1 000 fois. La largeur de cette cloche estime l’erreur-type.', scene: bars(bell(15, 2.5), { caption: '1000 MOY.' }) },
      { say: 'Mais aucune donnée nouvelle n’entre : on mesure l’incertitude, on ne la réduit pas.', scene: big(['MESURE', 'PAS REDUIT'], 'r', 1) },
      { say: 'Le bagging, lui, moyenne des modèles instables (gris). Leur moyenne (orange) varie moins.', scene: curve([{ f: wob(0), c: 'm' }, { f: wob(1), c: 'm' }, { f: wob(2), c: 'm' }, { f: avg, c: 'o' }], { caption: 'BAGGING' }) },
    ],
  },
  {
    id: 'novelty-effect', title: 'Un effet qui fond', cat: 'stats', level: 2,
    companies: ['Google'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/a-b-testing-a-search-recommendation-change-power-peeking-mixed-metrics-novelty' },
    prompt: 'Nouveau design : +8 % de clics en semaine 1, +4 % en semaine 2, +1 % en semaine 3. Que se passe-t-il ?',
    en: 'A/B testing a search recommendation change: how do you detect a novelty effect?',
    hints: ['Les habitués cliquent sur ce qui est nouveau.', 'L’effet dépend du temps depuis la 1re exposition.'],
    answer: { kind: 'choice', correct: 0, options: [
      'Effet de nouveauté : la curiosité s’épuise',
      'Effet d’apprentissage : il faut s’habituer',
      'Manque de puissance',
      'Saisonnalité',
    ] },
    solution: 'Effet de nouveauté. Découpe l’effet par jour depuis la 1re exposition, compare aux nouveaux utilisateurs, décide sur l’effet stable.',
    method: { name: 'Découper dans le temps', tip: 'Trace l’effet jour par jour : s’il fond, c’est de la nouveauté.' },
    steps: [
      { say: 'Semaine 1 : +8 %. Les habitués cliquent par curiosité sur ce qui change.', scene: bars([8, 4, 1], { hl: [0], labels: ['S1', 'S2', 'S3'], caption: 'LIFT' }) },
      { say: 'Puis l’effet fond : +4 %, puis +1 %. La curiosité s’épuise.', scene: bars([8, 4, 1], { hl: [1, 2], labels: ['S1', 'S2', 'S3'], caption: 'LIFT' }) },
      { say: 'Test : chez les nouveaux venus (bleu), rien à découvrir. Leur effet reste plat.', scene: curve([{ f: x => 0.15 + 0.7 * Math.exp(-5 * x), c: 'o' }, { f: () => 0.18, c: 'b' }], { caption: 'ANCIENS', xlabel: 'JOURS' }) },
      { say: 'Décide sur l’effet stable, environ +1 %, pas sur la première semaine.', scene: big(['+1%'], 'o') },
    ],
  },
  {
    id: 'srm-chi-square', title: 'Le split est-il vraiment 50/50 ?', cat: 'stats', level: 2,
    companies: ['Pinterest'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/interpret-a-b-results-for-video-pin-increase' },
    prompt: 'Split prévu 50/50 sur 200 000 utilisateurs. Contrôle : 98 750, traitement : 101 250. Que vaut le χ² ?',
    en: 'Run an SRM chi-square test at α = 0.001 for an intended 50/50 split (98,750 control vs 101,250 treatment).',
    hints: ['Attendu : 100 000 par groupe.', 'χ² = Σ (observé − attendu)² / attendu.', '2 × 1250² / 100 000.'],
    answer: { kind: 'number', value: 31.25, tol: 0.3 },
    solution: 'χ² = 2 × 1250²/100 000 = 31,25, p ≈ 2·10⁻⁸ < 0,001 : SRM, on cherche le bug avant de lire les résultats.',
    method: { name: 'Raisonner sous H0', tip: 'Si le split était vraiment 50/50, un tel écart serait-il plausible ?' },
    steps: [
      { say: 'Attendu : 100 000 par groupe. Le contrôle en a 1 250 de moins, le traitement 1 250 de plus.', scene: srm },
      { say: 'Pour chaque groupe : (observé − attendu)² / attendu = 1250² / 100 000 ≈ 15,6.', scene: big(['1250^2', '/100000'], 'k', 1) },
      { say: 'On additionne les deux groupes : χ² = 31,25.', scene: big(['31.25'], 'o') },
      { say: 'Avec 1 degré de liberté, p ≈ 2·10⁻⁸, bien sous 0,001. SRM : cherche le bug avant de conclure.', scene: curve([{ f: x => Math.exp(-7 * x) * 0.9, c: 'b' }], { caption: 'P = 2E-8', dots: [[0.95, 0.02, 'r']] }) },
    ],
  },
  {
    id: 'map-vs-mle-prior', title: 'MAP : un prior contre l’excès de confiance', cat: 'stats', level: 3,
    companies: ['Classique'],
    source: { label: 'kojino/120-Data-Science-Interview-Questions', url: 'https://github.com/kojino/120-Data-Science-Interview-Questions/blob/master/statistical-inference.md' },
    prompt: '3 lancers, 3 faces : le maximum de vraisemblance dit p = 1. Avec un a priori Beta(2,2), que vaut l’estimation MAP de p ?',
    en: "What's the difference between a MAP, MOM and MLE estimator? In which cases would you use each?",
    hints: ['Postérieur ∝ vraisemblance × a priori.', 'Beta(2,2) ∝ p(1 − p).', 'Maximise p⁴(1 − p).'],
    answer: { kind: 'number', value: 0.8, tol: 0.01 },
    solution: 'Postérieur ∝ p⁴(1 − p), maximum en p = 4/5 = 0,8. Le prior agit comme une régularisation.',
    method: { name: 'Prior = régularisation', tip: 'MAP = MLE + log-prior : un prior Beta ajoute des lancers fictifs.' },
    steps: [
      { say: 'MLE : seules les données parlent. 3 faces sur 3 → p = 1. Bien trop sûr de lui.', scene: curve([{ f: x => x ** 3, c: 'b' }], { caption: 'L(P) = P^3', xlabel: 'P', dots: [[1, 1, 'o']] }) },
      { say: 'Le prior Beta(2,2) ∝ p(1 − p) dit : « la pièce est sans doute proche de 0,5 ».', scene: curve([{ f: x => 4 * x * (1 - x), c: 'm' }], { caption: 'A PRIORI', xlabel: 'P' }) },
      { say: 'MAP : on multiplie les deux. p³ × p(1 − p) = p⁴(1 − p). Sommet en 4/5.', scene: curve([{ f: x => (x ** 4 * (1 - x)) / 0.08192, c: 'o' }], { caption: 'P^4(1-P)', xlabel: 'P', dots: [[0.8, 1, 'o']] }) },
      { say: 'Le prior compte comme 2 lancers fictifs (orange) : 1 face, 1 pile. 4 faces sur 5 = 0,8.', scene: coins('FFFFP', { hl: [3, 4], caption: '4/5 = 0.8' }) },
      { say: 'Même idée en ML : un prior gaussien sur les poids, c’est la régularisation L2.', scene: big(['PRIOR', '= L2'], 'b') },
    ],
  },
  {
    id: 'cuped-mde', title: 'CUPED : gratter du bruit', cat: 'stats', level: 3,
    companies: ['Meta'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/reduce-variance-with-covariate-adjustment' },
    prompt: 'Une métrique d’avant le test explique 36 % de la variance de ta métrique (R² = 0,36). Avec CUPED, à n égal, par combien est multiplié le MDE ?',
    en: 'A pre-period covariate explains 36% of the outcome variance. How does CUPED change Var(Δ), the sample size and the MDE?',
    hints: ['CUPED retire la part prévisible de la variance.', 'Variance restante : 1 − R².', 'Le MDE suit l’écart-type, pas la variance.'],
    answer: { kind: 'number', value: 0.8, tol: 0.01 },
    solution: 'Variance × (1 − 0,36) = 0,64, donc MDE × √0,64 = 0,8 (ou 36 % d’utilisateurs en moins à MDE égal).',
    method: { name: 'Retirer le bruit prévisible', tip: 'Variance restante = 1 − R² ; le MDE baisse en racine.' },
    steps: [
      { say: 'Ceux qui cliquaient beaucoup avant le test cliquent beaucoup pendant. Ce bruit-là est prévisible.', scene: scatter(cloud(12, 26, 0.1, 0.8, 0.45), { line: [0.1, 0.8], caption: 'AVANT/APRES' }) },
      { say: 'CUPED retire la part prévisible : Y − θX. Il reste 1 − 0,36 = 64 % de la variance.', scene: bars([100, 64], { hl: [1], labels: ['AVANT', 'CUPED'] }) },
      { say: 'Le MDE suit l’écart-type, donc la racine de la variance : √0,64 = 0,8.', scene: curve([{ f: Math.sqrt, c: 'b' }], { caption: 'MDE=RACINE', dots: [[0.64, 0.8, 'o']] }) },
      { say: 'MDE × 0,8 : on voit des effets 20 % plus petits. Ou 36 % d’utilisateurs en moins.', scene: big(['X0.8'], 'o') },
    ],
  },
  {
    id: 'cluster-design-effect', title: 'Marketplace : randomiser par cluster', cat: 'stats', level: 3,
    companies: ['Meta'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/design-experiments-under-network-interference' },
    prompt: 'Marketplace : les vendeurs traités volent des acheteurs aux témoins. On randomise donc par clusters de 101 utilisateurs, ICC = 0,05. Par combien multiplier la taille d’échantillon ?',
    en: 'Design an A/B test for a search-ranking change in a two-sided marketplace with spillovers. Compute the design effect and sample-size inflation.',
    hints: ['Dans un cluster, les gens se ressemblent.', 'Effet de plan = 1 + (m − 1) × ICC.', 'm = 101.'],
    answer: { kind: 'number', value: 6, tol: 0.05 },
    solution: 'Effet de plan = 1 + 100 × 0,05 = 6 : il faut 6 fois plus d’utilisateurs.',
    method: { name: 'Randomiser par cluster', tip: 'Interférence → on randomise des groupes entiers, et on paie 1 + (m − 1) × ICC.' },
    steps: [
      { say: 'A/B classique : traités (orange) et témoins (bleu) se disputent les mêmes acheteurs.', scene: crowd(30, { cols: 10, hl: i => i % 2 === 0, caption: 'MELANGE' }) },
      { say: 'Le traité gagne ce que le témoin perd : l’effet mesuré est gonflé.', scene: bars([10, 4], { hl: [0], labels: ['A/B', 'VRAI'] }) },
      { say: 'Solution : randomiser des clusters entiers (ville, communauté). Plus de fuite entre groupes.', scene: clusters },
      { say: 'Mais 101 voisins se ressemblent : effet de plan = 1 + 100 × 0,05.', scene: big(['1+100X0.05'], 'k', 1) },
      { say: 'Effet de plan = 6 : il faut 6 fois plus d’utilisateurs.', scene: bars([1, 6], { hl: [1], labels: ['A/B', 'CLUST'] }) },
    ],
  },
]
