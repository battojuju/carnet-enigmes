import type { Exercise } from '../lib/types'
import { type Ink, type Scene, bars, big, curve, prog, space, textW } from '../lib/pixel'

// ---------- scenes specific to deep learning / LLM puzzles ----------

/** Bars going up or down from a midline (for signed values like gradients) */
const signed = (vals: number[], labels: string[]): Scene => (g, t) => {
  const mid = 12, H = 9
  const max = Math.max(...vals.map(Math.abs))
  const bw = Math.floor((48 - 4) / vals.length) - 1
  const x0 = Math.round((48 - vals.length * (bw + 1) + 1) / 2)
  const p = prog(t, 0, 1)
  g.rect(x0 - 1, mid, vals.length * (bw + 1) + 1, 1, 'k')
  vals.forEach((v, i) => {
    const h = Math.round((Math.abs(v) / max) * H * p), x = x0 + i * (bw + 1)
    g.rect(x, v < 0 ? mid + 1 : mid - h, bw, h, v < 0 ? 'o' : 'b')
    g.text(labels[i], x + Math.floor((bw - textW(labels[i])) / 2), 22, 'm')
  })
}

/** Computation graph X -> H -> Z -> P: forward values under each node, gradients (orange) appear right to left */
const chain = (vals: (string | null)[], grads: (string | null)[], title?: string): Scene => (g, t) => {
  const names = ['X', 'H', 'Z', 'P'], cx = [6, 18, 30, 42]
  names.forEach((n, i) => {
    g.frame(cx[i] - 3, 6, 7, 7, 'k'); g.text(n, cx[i] - 1, 7, 'k')
    if (i < 3) g.line(cx[i] + 4, 9, cx[i + 1] - 4, 9, 'm')
    if (vals[i]) g.ctext(vals[i]!, 15, 'b', 1, cx[i])
  })
  grads.forEach((s, i) => { if (s && t > (3 - i) * 0.4) g.ctext(s, 21, 'o', 1, cx[i]) })
  if (title && t > 1.2) g.ctext(title, 0, 'o')
}

/** LoRA: a big frozen W, plus a thin B (tall) and thin A (wide) */
const lora = (stage: 0 | 1): Scene => (g, t) => {
  g.rect(2, 7, 18, 18, stage ? 'm' : 'b'); g.ctext('W', 1, 'k', 1, 11)
  if (!stage) return
  const p = prog(t, 0.3, 0.8)
  g.text('+', 21, 13, 'k')
  g.rect(26, 7, 3, Math.round(18 * p), 'o'); g.ctext('B', 1, 'k', 1, 27)
  g.rect(30, 7, Math.round(17 * p), 3, 'o'); g.ctext('A', 1, 'k', 1, 38)
}

/** Q, K, V, O: four d x d squares; `split` cuts each into 4 head slices */
const mats = (split = false): Scene => (g, t) => {
  ;['Q', 'K', 'V', 'O'].forEach((n, i) => {
    if (t < i * 0.3) return
    const x = 3 + i * 11
    g.rect(x, 4, 9, 9, i === 3 ? 'o' : 'b')
    if (split) for (const dx of [2, 4, 6]) g.rect(x + dx, 4, 1, 9, 'w')
    g.ctext(n, 15, 'k', 1, x + 4)
  })
  if (t > 1.4) g.ctext(split ? '16 TETES' : 'D X D', 21, 'k')
}

/** MoE: a token, a router, 8 experts; `on` lists the chosen experts */
const moe = (on: number[], label?: string): Scene => (g, t) => {
  g.rect(3, 11, 5, 5, 'k'); g.line(8, 13, 13, 13, 'k')
  g.rect(14, 12, 3, 3, 'm')
  for (let i = 0; i < 8; i++) {
    const y = 1 + i * 3, hot = on.includes(i) && t > 0.6
    if (on.includes(i) || !on.length) g.line(17, 13, 33, y + 1, hot ? 'o' : 's', on.length ? prog(t, 0.2, 0.4) : 1)
    g.rect(34, y, 12, 2, hot ? 'o' : 's')
  }
  if (label && t > 1) g.text(label, 1, 20, 'o')
}

/** n x n score grid processed tile by tile; the current tile is copied into a small fast memory */
const tiles: Scene = (g, t) => {
  const k = Math.floor(t * 3) % 16, bi = k % 4, bj = Math.floor(k / 4)
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const cur = Math.floor(i / 2) === bi && Math.floor(j / 2) === bj
    g.rect(2 + i * 3, 2 + j * 3, 2, 2, cur ? 'o' : 's')
  }
  g.ctext('SRAM', 4, 'k', 1, 38)
  g.frame(31, 11, 15, 11, 'k'); g.rect(35, 13, 7, 7, 'o')
}

/** Two boxes side by side with a setting under each (second one in red) */
const two = (a: string, b: string, sa: string, sb: string): Scene => (g, t) => {
  g.frame(1, 3, 22, 9, 'k'); g.ctext(a, 5, 'k', 1, 12)
  g.frame(25, 3, 22, 9, 'k'); g.ctext(b, 5, 'k', 1, 36)
  if (t > 0.6) { g.ctext(sa, 15, 'b', 1, 12); g.ctext(sb, 15, 'r', 1, 36) }
  if (t > 1.2) g.ctext('=/=', 21, 'r')
}

const ON_LINE: [number, number, Ink][] = [0.1, 0.25, 0.4, 0.55, 0.7, 0.85].map(x => [x, 0.5, 'b'])
const OFF_LINE: [number, number, Ink][] = [[0.1, 0.62, 'r'], [0.25, 0.4, 'r'], [0.4, 0.71, 'r'], [0.55, 0.33, 'r'], [0.7, 0.58, 'r'], [0.85, 0.25, 'r']]
const sigmoid = (z: number) => 1 / (1 + Math.exp(-z))
const TOPP = [50, 20, 15, 10, 5]

export const LLM: Exercise[] = [
  // ---------------- level 1 ----------------
  {
    id: 'causal-mask', title: 'Le masque causal', cat: 'ml', level: 1,
    companies: ['Applied Intuition'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/implement-correct-attention-masking' },
    prompt: 'Attention causale (décodeur) sur une phrase de 5 tokens. Combien de scores de la matrice 5 × 5 restent non masqués ?',
    en: 'Implement a causal mask that prevents attending to future tokens.',
    hints: ['Un token ne voit que lui-même et le passé.', 'Le token n°k voit k tokens.', '1 + 2 + 3 + 4 + 5.'],
    answer: { kind: 'number', value: 15, tol: 0 },
    solution: '15 = 5·6/2 : le triangle inférieur, diagonale comprise. Les 10 autres sont mis à −∞.',
    method: { name: 'Compter les cas favorables', tip: 'Dessine la grille et compte ligne par ligne.' },
    steps: [
      { say: 'Sans masque, chaque token (ligne) regarde les 5 tokens (colonnes) : 25 scores.', scene: space(5, 5, () => 'b', { caption: '5 X 5' }) },
      { say: 'Masque causal : interdit de regarder le futur. On met −∞ au-dessus de la diagonale.', scene: space(5, 5, (i, j) => (i <= j ? 'b' : 'r'), { caption: 'FUTUR=-INF' }) },
      { say: 'Après la softmax, −∞ devient un poids 0. Ligne k : k scores gardés.', scene: bars([1, 2, 3, 4, 5], { labels: ['1', '2', '3', '4', '5'], caption: 'PAR LIGNE' }) },
      { say: '1 + 2 + 3 + 4 + 5 = 15 scores gardés, 10 masqués.', scene: big(['15'], 'o') },
    ],
  },
  {
    id: 'attention-quadratic-cost', title: 'Doubler le contexte', cat: 'ml', level: 1,
    companies: ['Amazon'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/optimize-attention-for-long-sequences' },
    prompt: 'On passe le contexte de 4k à 8k tokens. Par combien est multipliée la taille de la matrice d’attention ?',
    en: 'Full softmax attention scales quadratically with sequence length. How would you optimize attention for long sequences?',
    hints: ['Chaque token a un score avec chaque token.', 'Combien de cases dans une grille n × n ?'],
    answer: { kind: 'number', value: 4, tol: 0 },
    solution: '× 4 : la matrice fait n × n, donc doubler n quadruple les cases.',
    method: { name: 'Coût en n²', tip: 'Tout ce qui compare chaque paire grandit comme n².' },
    steps: [
      { say: 'Chaque token regarde tous les autres : une grille n × n de scores.', scene: space(4, 4, () => 'b', { caption: 'N' }) },
      { say: 'Contexte doublé : la grille fait 2n × 2n. Les cases neuves sont en orange.', scene: space(8, 8, (i, j) => (i < 4 && j < 4 ? 'b' : 'o'), { caption: '2N' }) },
      { say: 'Le coût suit n² : il monte de plus en plus vite.', scene: curve([{ f: x => x * x, c: 'b' }], { caption: 'COUT', xlabel: 'N', dots: [[0.5, 0.25, 'k'], [1, 1, 'o']] }) },
      { say: '× 2 en longueur → × 4 en calcul et mémoire d’attention.', scene: big(['X4'], 'o') },
    ],
  },
  {
    id: 'vanishing-gradients', title: 'Le gradient qui disparaît', cat: 'ml', level: 1,
    companies: ['C3 AI'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/identify-what-does-not-fix-vanishing-gradients' },
    prompt: 'Un réseau profond à sigmoïdes n’apprend plus dans ses premières couches. Quelle idée NE corrige PAS le problème ?',
    en: 'Explain why raising the learning rate does not fix vanishing gradients, and compare skip connections, ReLU and batch normalization.',
    hints: ['La pente de la sigmoïde vaut au plus 0,25.', 'Le learning rate agit après le calcul du gradient.'],
    answer: { kind: 'choice', correct: 0, options: [
      'Augmenter le learning rate',
      'Des connexions résiduelles',
      'ReLU au lieu de sigmoïde',
      'Batch normalization',
    ] },
    solution: 'Le learning rate multiplie un gradient déjà quasi nul. Il faut changer le chemin du gradient.',
    method: { name: 'Suivre le produit', tip: 'Un gradient profond est un produit de pentes : regarde si elles sont < 1.' },
    steps: [
      { say: 'La sigmoïde est plate presque partout. Sa pente vaut au plus 0,25.', scene: curve([{ f: x => sigmoid(12 * (x - 0.5)), c: 'b' }], { caption: 'SIGMOIDE', dots: [[0.5, 0.5, 'o']] }) },
      { say: 'Le gradient se multiplie par la pente à chaque couche : 0,25¹⁰ ≈ 0,000001.', scene: bars(Array.from({ length: 10 }, (_, i) => 0.25 ** (9 - i)), { caption: '10 COUCHES' }) },
      { say: 'Un learning rate plus grand ne fait que multiplier ce presque-zéro. Et la fin du réseau explose.', scene: big(['LR X10', '-> 0'], 'r') },
      { say: 'Les vrais remèdes : ReLU, BatchNorm, et surtout x + f(x), une autoroute pour le gradient.', scene: bars([1, 0.97, 0.95, 0.94, 0.92, 0.9, 0.9, 0.88, 0.87, 0.85], { c: 'g', caption: 'RESIDUEL' }) },
    ],
  },
  {
    id: 'llm-memory-fp16', title: 'Combien de Go pour 7B ?', cat: 'ml', level: 1,
    companies: ['Classique'],
    source: { label: 'PracHub (guide)', url: 'https://prachub.com/resources/llms-42-llms-hardware-memory-and-performance' },
    prompt: 'Un modèle de 7 milliards de paramètres en fp16. Combien de Go pour stocker juste les poids ?',
    en: 'How much GPU memory do you need to serve a 7B model in fp16? And in int8?',
    hints: ['fp16 = 16 bits.', '16 bits = 2 octets.', '7 milliards × 2 octets.'],
    answer: { kind: 'number', value: 14, tol: 1 },
    solution: '7 × 10⁹ × 2 octets = 14 Go (7 Go en int8, 3,5 Go en int4), avant le KV cache.',
    method: { name: 'Paramètres × octets', tip: 'Mémoire des poids = nombre de paramètres × octets par paramètre.' },
    steps: [
      { say: 'Un paramètre en fp16 tient sur 16 bits, soit 2 octets.', scene: space(8, 2, () => 'b', { caption: '16 BITS=2 O' }) },
      { say: '7 milliards de paramètres × 2 octets = 14 milliards d’octets.', scene: big(['14 GO'], 'o') },
      { say: 'Quantifier réduit les bits : 8 bits → 7 Go, 4 bits → 3,5 Go.', scene: bars([28, 14, 7, 3.5], { labels: ['32', '16', '8', '4'], hl: [1], caption: 'GO / BITS' }) },
      { say: 'Réponse : 14 Go de poids. Garde de la marge pour le KV cache et les activations.', scene: bars([14, 4], { labels: ['POIDS', 'KV'], hl: [0] }) },
    ],
  },

  // ---------------- level 2 ----------------
  {
    id: 'softmax-ce-gradient', title: 'Gradient softmax + entropie croisée', cat: 'ml', level: 2,
    companies: ['OpenAI'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/build-and-troubleshoot-image-classification-and-backprop' },
    prompt: 'Softmax + entropie croisée sur 3 classes. Le modèle prédit p = (0,7 ; 0,2 ; 0,1), la bonne classe est la 1re. Gradient de la perte par rapport au logit de la bonne classe ?',
    en: 'Two-layer net with softmax cross-entropy: derive the analytical gradients in NumPy (and check them numerically).',
    hints: ['La cible y est un vecteur one-hot.', 'Le gradient sur les logits a une forme très simple.', '∂L/∂z = p − y.'],
    answer: { kind: 'number', value: -0.3, tol: 0.01 },
    solution: '∂L/∂z = p − y = (−0,3 ; 0,2 ; 0,1). Pour la bonne classe : −0,3.',
    method: { name: 'Prédiction moins cible', tip: 'Softmax + entropie croisée (comme sigmoïde + log-loss) : gradient = p − y.' },
    steps: [
      { say: 'Le modèle donne 70 % à la bonne classe, 20 % et 10 % aux autres.', scene: bars([0.7, 0.2, 0.1], { labels: ['P1', 'P2', 'P3'], hl: [0] }) },
      { say: 'La cible y est un one-hot : 1 sur la bonne classe, 0 ailleurs.', scene: bars([1, 0, 0], { labels: ['Y1', 'Y2', 'Y3'], c: 'g' }) },
      { say: 'Les termes de la softmax se simplifient : le gradient sur les logits vaut p − y.', scene: signed([-0.3, 0.2, 0.1], ['-.3', '.2', '.1']) },
      { say: 'Bonne classe : 0,7 − 1 = −0,3. La descente de gradient monte ce logit.', scene: big(['-0.3'], 'o') },
    ],
  },
  {
    id: 'backprop-tiny-net', title: 'Backprop à la main', cat: 'ml', level: 2,
    companies: ['Anthropic'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/implement-and-derive-backprop-from-scratch' },
    prompt: 'h = ReLU(w1·x), z = w2·h + b2, p = σ(z), perte = entropie croisée binaire. Avec x = 1, w1 = 2, w2 = 2, b2 = −4 et y = 1, que vaut ∂L/∂w1 ?',
    en: 'Derive and implement backprop for a one-hidden-layer binary classifier without autograd, with finite-difference gradient checks.',
    hints: ['Fais d’abord la passe avant : h, z, p.', 'Sigmoïde + log-loss : ∂L/∂z = p − y.', 'Puis × w2, × ReLU′(=1), × x.'],
    answer: { kind: 'number', value: -1, tol: 0.01 },
    solution: '∂L/∂w1 = (p − y)·w2·1·x = (−0,5)·2·1·1 = −1.',
    method: { name: 'Règle de la chaîne', tip: 'Passe avant pour les valeurs, puis multiplie les dérivées locales en reculant.' },
    steps: [
      { say: 'Le réseau : x, puis h = ReLU(w1·x), puis z = w2·h + b2, puis p = σ(z).', scene: chain([null, null, null, null], []) },
      { say: 'Passe avant : h = 2, z = 2·2 − 4 = 0, donc p = 0,5.', scene: chain(['1', '2', '0', '.5'], []) },
      { say: 'Sigmoïde + log-loss : ∂L/∂z = p − y = 0,5 − 1 = −0,5.', scene: chain(['1', '2', '0', '.5'], [null, null, '-.5']) },
      { say: 'On recule : ∂L/∂h = −0,5 × w2 = −1. ReLU laisse passer car h > 0.', scene: chain(['1', '2', '0', '.5'], [null, '-1', '-.5']) },
      { say: 'Enfin ∂L/∂w1 = ∂L/∂h × x = −1 × 1 = −1.', scene: chain(['1', '2', '0', '.5'], ['-1', '-1', '-.5'], 'DW1 = -1') },
    ],
  },
  {
    id: 'perplexity', title: 'Calculer une perplexité', cat: 'ml', level: 2,
    companies: ['Google'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/interpret-language-model-perplexity' },
    prompt: 'Sur 3 tokens, le modèle donne au bon token les probas 1/2, 1/4 puis 1/8. Quelle est sa perplexité ?',
    en: 'Define perplexity for an autoregressive language model and derive its relationship to the average negative log-likelihood.',
    hints: ['Perplexité = exp(perte moyenne).', 'En base 2 : 1, 2 et 3 bits.', 'Moyenne 2 bits → 2².'],
    answer: { kind: 'number', value: 4, tol: 0.01 },
    solution: 'Perte moyenne = 2 bits (= ln 4), perplexité = 2² = 4.',
    method: { name: 'Exp de la perte', tip: 'Perplexité = exp(entropie croisée moyenne) = nombre de choix « équivalents ».' },
    steps: [
      { say: 'Les probas données au bon token : 1/2, 1/4, 1/8.', scene: bars([4, 2, 1], { caption: '1/2 1/4 1/8' }) },
      { say: 'La surprise −log₂ p vaut 1, 2 et 3 bits. Moyenne : 2 bits.', scene: bars([1, 2, 3], { labels: ['1', '2', '3'], hl: [1], caption: 'BITS' }) },
      { say: 'Perplexité = 2^(perte moyenne) = 2² = 4. Même chose avec exp et ln.', scene: big(['2^2=4'], 'o') },
      { say: 'Perplexité 4 : le modèle hésite comme entre 4 tokens équiprobables.', scene: space(4, 1, i => (i ? 'b' : 'o'), { caption: '4 CHOIX' }) },
    ],
  },
  {
    id: 'top-p-sampling', title: 'Le nucleus sampling (top-p)', cat: 'ml', level: 2,
    companies: ['Mistral AI'],
    source: { label: 'PracHub (listing)', url: 'https://prachub.com/interview-questions/explain-transformer-internals-and-implement-top-p-decoding' },
    prompt: 'Probas triées des prochains tokens : 50 %, 20 %, 15 %, 10 %, 5 %. Avec top-p = 0,8, combien de tokens restent candidats ?',
    en: 'Explain transformer internals, then implement top-p (nucleus) decoding.',
    hints: ['Trie, puis additionne depuis le plus probable.', 'Arrête-toi dès que la somme atteint 0,8.'],
    answer: { kind: 'number', value: 3, tol: 0 },
    solution: '50 + 20 = 70 % < 80 %, + 15 = 85 % ≥ 80 % : 3 tokens, puis on renormalise.',
    method: { name: 'Cumuler jusqu’au seuil', tip: 'Top-p garde le plus petit groupe de tokens dont la proba cumulée atteint p.' },
    steps: [
      { say: 'Les tokens sont triés du plus probable au moins probable.', scene: bars(TOPP, { caption: 'TRIES' }) },
      { say: 'On additionne : 50 + 20 = 70 %. Pas encore 80 %.', scene: bars(TOPP, { hl: [0, 1], caption: 'CUM 70%' }) },
      { say: 'On ajoute 15 : 85 %. Le seuil est atteint, on s’arrête.', scene: bars(TOPP, { hl: [0, 1, 2], caption: 'CUM 85%' }) },
      { say: '3 tokens gardés. On renormalise leurs probas, puis on tire au sort parmi eux.', scene: bars([50, 20, 15], { labels: ['50', '20', '15'], hl: [0, 1, 2], caption: '3 TOKENS' }) },
    ],
  },
  {
    id: 'moe-top2-routing', title: 'Mixture of Experts', cat: 'ml', level: 2,
    companies: ['Mistral AI'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/explain-mixture-of-experts-and-expert-parallelism' },
    prompt: 'Une couche MoE a 8 experts et un routage top-2 (comme Mixtral). Quelle fraction des poids experts sert à un token ?',
    en: 'Explain a mixture-of-experts transformer: top-k routing, load balancing, and why total parameters differ from active parameters.',
    hints: ['Le routeur choisit k experts par token.', 'Ici k = 2 sur 8.'],
    answer: { kind: 'number', value: 0.25 },
    solution: '2/8 = 25 % : beaucoup de paramètres au total, peu de calcul par token.',
    method: { name: 'Actifs vs totaux', tip: 'MoE : on paie le calcul des k experts choisis, pas de tous.' },
    steps: [
      { say: 'Une couche MoE : 8 experts (des FFN). Un routeur regarde chaque token.', scene: moe([]) },
      { say: 'Top-2 : le token ne passe que par les 2 experts les mieux notés.', scene: moe([2, 5], 'TOP-2') },
      { say: 'Seuls 2/8 = 25 % des poids experts calculent pour ce token.', scene: moe([2, 5], '25%') },
      { say: 'Piège : le routeur s’entiche de quelques experts, les autres ne servent à rien.', scene: bars([9, 1, 0.5, 7, 1, 0.5, 1, 1], { hl: [0, 3], caption: 'INEGAL' }) },
      { say: 'Une perte d’équilibrage pousse vers une charge égale entre experts.', scene: bars([3, 3, 2.6, 3, 3, 2.8, 3, 3], { c: 'g', caption: 'EQUILIBRE' }) },
    ],
  },
  {
    id: 'lora-param-count', title: 'Compter les paramètres LoRA', cat: 'ml', level: 2,
    companies: ['Raiffeisenbank'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/lora-why-it-is-needed-and-how-to-count-adapter-parameters-at-rank-8' },
    prompt: 'Une matrice de poids fait 500 × 1000. Combien de paramètres entraînables pour un adaptateur LoRA de rang 8 ?',
    en: 'What is LoRA and why is it needed? Count the parameters of a rank-8 LoRA adapter for a 500 × 1000 weight matrix.',
    hints: ['LoRA écrit la mise à jour ΔW = B·A.', 'B fait 500 × 8, A fait 8 × 1000.'],
    answer: { kind: 'number', value: 12000, tol: 0 },
    solution: '8 × (500 + 1000) = 12 000, contre 500 000 en fine-tuning complet (2,4 %).',
    method: { name: 'Factoriser en rang faible', tip: 'Une matrice d × k de rang r coûte r·(d + k) au lieu de d·k.' },
    steps: [
      { say: 'W fait 500 × 1000 = 500 000 poids. Fine-tuning complet : on les entraîne tous.', scene: lora(0) },
      { say: 'LoRA gèle W et apprend ΔW = B·A : B fait 500 × 8, A fait 8 × 1000.', scene: lora(1) },
      { say: 'B : 4 000 paramètres. A : 8 000. Total : 8 × (500 + 1000).', scene: big(['12000'], 'o') },
      { say: '12 000 paramètres, soit 2,4 % du fine-tuning complet.', scene: bars([500, 12], { labels: ['FULL', 'LORA'], hl: [1] }) },
    ],
  },
  {
    id: 'attention-param-count', title: 'Paramètres d’une attention', cat: 'ml', level: 2,
    companies: ['Classique'],
    source: { label: 'TechPrep', url: 'https://www.techprep.app/problems/transformers-how-many-trainable-parameters-are-in-a-standard-multi-head-self-attent' },
    prompt: 'Self-attention multi-têtes, d_model = 1024, 16 têtes. Combien de millions de paramètres (sans les biais) ?',
    en: 'How many trainable parameters are in a standard multi-head self-attention layer with hidden dimension d_model?',
    hints: ['Compte les projections : Q, K, V… et une de plus.', 'Chacune est d × d.', 'Le nombre de têtes ne change rien.'],
    answer: { kind: 'number', value: 4.19, tol: 0.2 },
    solution: '4 × 1024² ≈ 4,2 millions, quel que soit le nombre de têtes.',
    method: { name: 'Compter les matrices', tip: 'Liste chaque matrice de poids et sa forme, puis additionne.' },
    steps: [
      { say: 'Quatre projections : Q, K, V, puis la sortie O. Chacune fait d × d.', scene: mats() },
      { say: '16 têtes ? On découpe chaque matrice en tranches. Le total ne change pas.', scene: mats(true) },
      { say: '4 × 1024² = 4 194 304, soit environ 4,2 millions.', scene: big(['4.2 M'], 'o') },
      { say: 'Bonus : le FFN (d → 4d → d) ajoute 8d². Une couche ≈ 12d².', scene: bars([4, 8], { labels: ['ATTN', 'FFN'], hl: [0], caption: 'EN D^2' }) },
    ],
  },

  // ---------------- level 3 ----------------
  {
    id: 'grpo-ratio-on-policy', title: 'Le ratio GRPO ≠ 1 ?', cat: 'ml', level: 3,
    companies: ['Anthropic'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/debug-a-grpo-training-loop-and-explain-ratios' },
    prompt: 'Boucle GRPO strictement on-policy, un seul pas de gradient par lot. Le ratio π/π_old n’est pas toujours 1 au premier pas. Cause la plus probable ?',
    en: 'Debug a GRPO training step: the loop is strictly on-policy, so why is the importance ratio not always 1?',
    hints: ['Avant tout pas, π et π_old sont les mêmes poids.', 'Qui a calculé π_old ? Qui calcule π ?'],
    answer: { kind: 'choice', correct: 0, options: [
      'Générateur et entraîneur ne calculent pas les mêmes log-probs',
      'Le clipping PPO est trop serré',
      'Les avantages sont mal normalisés',
      'Le learning rate est trop élevé',
    ] },
    solution: 'Un écart de calcul : température/top-p, précision, poids pas à jour ou kernels différents entre génération et entraînement.',
    method: { name: 'Isoler les différences', tip: 'Si deux chemins devraient donner le même nombre, liste tout ce qui diffère entre eux.' },
    steps: [
      { say: 'Ratio = π(token) / π_old(token). On-policy, avant tout pas : mêmes poids, ratio = 1.', scene: curve([{ f: () => 0.5, c: 'g' }], { dots: ON_LINE, caption: 'RATIO = 1' }) },
      { say: 'Or tu vois des ratios qui s’écartent de 1 dès le premier pas.', scene: curve([{ f: () => 0.5, c: 'g' }], { dots: OFF_LINE, caption: 'OBSERVE' }) },
      { say: 'Clipping, avantages, learning rate : aucun n’agit avant la mise à jour. Le bug est ailleurs.', scene: big(['PAS LR', 'PAS CLIP'], 'k', 1) },
      { say: 'Coupable : le générateur échantillonne avec température ou top-p, l’entraîneur recalcule sans.', scene: two('GEN', 'TRAIN', 'T=0.7', 'T=1') },
      { say: 'Autres suspects : bf16 vs fp32, poids pas à jour. Les deux chemins doivent donner les mêmes log-probs.', scene: two('GEN', 'TRAIN', 'BF16', 'FP32') },
    ],
  },
  {
    id: 'flash-attention', title: 'Ce que fait FlashAttention', cat: 'ml', level: 3,
    companies: ['Amazon'],
    source: { label: 'PracHub (rapport candidat)', url: 'https://prachub.com/interview-questions/optimize-attention-for-long-sequences' },
    prompt: 'FlashAttention accélère l’attention sur les longues séquences. Qu’est-ce qui change vraiment ?',
    en: 'Explain at a high level why FlashAttention improves performance and where it helps most.',
    hints: ['Le GPU calcule vite, mais lit sa mémoire lentement.', 'Le résultat est-il approché ou exact ?'],
    answer: { kind: 'choice', correct: 0, options: [
      'Même résultat exact, sans écrire la matrice n × n en mémoire GPU',
      'Une attention creuse approchée',
      'Un calcul en O(n) au lieu de O(n²)',
      'Moins de têtes d’attention',
    ] },
    solution: 'Calcul exact par blocs en SRAM, softmax en ligne : mémoire O(n), moins d’accès HBM, mais toujours O(n²) calculs.',
    method: { name: 'Penser en accès mémoire', tip: 'Sur GPU, déplacer les données coûte souvent plus que les calculer.' },
    steps: [
      { say: 'Attention standard : toute la matrice n × n est écrite puis relue dans la mémoire lente du GPU.', scene: space(8, 8, () => 'r', { caption: 'N X N' }) },
      { say: 'FlashAttention : on traite un petit bloc à la fois, dans la mémoire rapide (SRAM).', scene: tiles },
      { say: 'Une softmax « en ligne » met à jour max et somme bloc par bloc. La grande matrice n’existe jamais.', scene: tiles },
      { say: 'Mémoire en O(n) au lieu de O(n²). Mais les calculs restent en n².', scene: bars([64, 8], { labels: ['STD', 'FLASH'], hl: [1], caption: 'MEMOIRE' }) },
      { say: 'Donc : même résultat exact, beaucoup moins d’allers-retours mémoire. Pas une approximation.', scene: big(['EXACT'], 'g') },
    ],
  },
  {
    id: 'adam-training-memory', title: 'Entraîner 7B avec Adam', cat: 'ml', level: 3,
    companies: ['Classique'],
    source: { label: 'techinterview.org', url: 'https://www.techinterview.org/post/3233477286/distributed-training-interview-questions/' },
    prompt: 'Entraînement en précision mixte (bf16) avec Adam d’un modèle de 7 milliards de paramètres. Combien de Go pour poids, gradients et état d’Adam, sans les activations ?',
    en: 'Why does a large model not fit on one GPU for training? Estimate the memory for weights, gradients and Adam state.',
    hints: ['Poids et gradients en bf16 : 2 + 2 octets.', 'Adam garde une copie fp32 des poids, plus m et v.', '2 + 2 + 4 + 4 + 4 octets.'],
    answer: { kind: 'number', value: 112, tol: 4 },
    solution: '16 octets par paramètre × 7 × 10⁹ = 112 Go, avant même les activations.',
    method: { name: 'Paramètres × octets', tip: 'Mémoire = nombre de paramètres × octets par paramètre ; compte chaque copie.' },
    steps: [
      { say: 'Poids et gradients en bf16 : 2 + 2 octets par paramètre.', scene: bars([2, 2, 4, 4, 4], { labels: ['W', 'G', 'C', 'M', 'V'], hl: [0, 1] }) },
      { say: 'Adam ajoute une copie fp32 des poids (C), plus ses moments m et v : 3 × 4 octets.', scene: bars([2, 2, 4, 4, 4], { labels: ['W', 'G', 'C', 'M', 'V'], hl: [2, 3, 4] }) },
      { say: 'Total : 16 octets par paramètre, huit fois plus que les poids seuls.', scene: big(['16 O', '/PARAM'], 'k') },
      { say: '7 milliards × 16 = 112 Go. Plus qu’un GPU de 80 Go : il faut découper (ZeRO, FSDP).', scene: bars([112, 80], { labels: ['BESOIN', 'GPU'], hl: [0], caption: '112 GO' }) },
    ],
  },
]
