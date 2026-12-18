# Carnet d'énigmes

Entraînement quotidien aux énigmes d'entretien **Data Scientist / ML Engineer** (Google, Meta, Amazon, OpenAI, Anthropic, Mistral…) : probabilités, stats et théorie ML.

- **3 énigmes par jour** : les révisions dues d'abord, puis des nouvelles. La série (🔥) et l'XP motivent à revenir.
- **Répétition espacée** : une énigme ratée revient le lendemain. Une énigme réussie revient dans 3, puis 7, 21 et 60 jours.
- **Indices progressifs**, puis réponse : nombre (`2/3`, `0,5`, `66%`) ou QCM.
- **Explication animée** : des slides en pixel-art jouées comme une vidéo, une phrase simple par étape, et la **méthode** à retenir.
- **Sources** : chaque énigme cite où elle a été rapportée (PracHub, Prepfully, Glassdoor, Chip Huyen…). Ces sources sont des témoignages de candidats, pas des confirmations des entreprises.

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # tests de la logique (progression, réponses)
npm run build    # site statique dans dist/
```

La progression est stockée dans le `localStorage` du navigateur : rien n'est envoyé nulle part.

## Ajouter une énigme

Les énigmes sont dans `src/data/proba.ts` et `src/data/statsml.ts`. Une énigme, ce sont des données : énoncé, indices, réponse, méthode et étapes. Chaque étape associe une phrase (`say`) à une scène (`scene`), construite avec les briques de `src/lib/pixel.ts` :
`coins`, `dice`, `doors`, `space` (grille des cas), `tree`, `bars`, `curve`, `scatter`, `net`, `balls`, `crowd`, `big`, `layer`.

## Déploiement

Chaque push sur `main` lance les tests, construit le site et le publie sur GitHub Pages (`.github/workflows/pages.yml`).
