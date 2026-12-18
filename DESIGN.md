# Design — Carnet d'énigmes

World: a Japanese-style puzzle magazine. One problem per page, a numbered issue, printed black grids, saturated cover inks. The grid cell is the atom: buttons, chips, progress, difficulty and every animation pixel are square cells.

## Tokens

| Token | Value | Role |
|---|---|---|
| `--paper` | `#fffdf6` | page ground |
| `--paper-2` | `#f6f0e0` | secondary panel, done cards |
| `--ink` | `#1d1a17` | text, 2px rules, primary buttons |
| `--ink-2` | `#5c554a` | secondary text |
| `--rule` | `#d9d0bb` | dashed separators |
| `--o` | `#ff5a1f` | **Proba** ink, top bar |
| `--b` | `#2b6cff` | **Stats** ink, focus ring |
| `--y` | `#ffd23f` | **ML** ink, hints, "done for today" |
| `--g` / `--r` | `#12a37a` / `#e0323c` | right / wrong only |

One ink per category, used everywhere for that category (card tab, tag, slide counter, method box) and never as decoration.

## Type

Archivo (self-hosted variable font, `public/fonts`). Headings 750–800 weight at 85% width. Body 16px/1.5. Display numbers (streak, XP) are drawn cell by cell from the same 3×5 pixel font as the animations (`PixText`).

## Shapes

Square corners, 2px ink borders, no shadows or gradients. Dashed `--rule` lines for internal separators.

## Motion

- Pixel scenes animate on a 48×27 grid (`src/lib/pixel.ts`). The player advances through slides like a video, about 5 s per slide.
- UI transitions run 120–260 ms.
- With `prefers-reduced-motion`, scenes show their final frame and transitions are off.
