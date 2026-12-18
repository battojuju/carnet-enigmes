---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: []
---

# Surface: Daily Puzzles app (all routes)

Scope: whole app (Aujourd'hui, Bibliothèque, Exercice, Explication). Mode: operate. Audience: one DS/MLE preparing interviews, daily short sessions, laptop + phone. Job: do 3 puzzles a day, understand the method. Proof: sourced exercises, method tags. Constraints: French UI, few words, pixel-art animated explanations, static site on GitHub Pages.

## Direction contract

THESIS: The app is a puzzle booklet you open every day: one problem per page, a numbered issue, a grid that draws the answer. It refuses the dark-mode LeetCode dashboard with neon accent.

OWN-WORLD: Warm white paper ground (#fffdf6), black printed grid lines (2px ink #1d1a17), flat saturated cover inks: orange #ff5a1f (Proba), blue #2b6cff (Stats), yellow #ffd23f (ML). Cells are the atom: buttons, chips, progress and animation pixels are all square cells on one 8px module. Square corners, no soft shadows, no gradients.

STORY: Open the app, see today's 3 puzzles and the streak; open one, think, take hints, answer; watch the grid animate the solution step by step with one short sentence and a method tag; come back tomorrow.

FIRST VIEWPORT: Top bar in orange ink with app name, streak digits built from cells, XP. Below: "Aujourd'hui" with the 15-min session budget bar in cells, then three puzzle cards (n°, category ink tab, difficulty as filled cells, title) in a row; primary action "Commencer" on the first card.

FORM: Japanese puzzle magazine booklet; grounded list position 3 of 7; seed:65ee8ab232717822. Raises: Crouwel grid as armature (display digits from cells); orienteering fixed ink per category; j-card visible session budget.

FINISH: "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
