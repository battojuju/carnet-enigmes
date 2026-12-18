import { FONT } from '../lib/pixel'

// Pixel icons on a 7x7 grid, drawn as SVG rects so they stay crisp and take currentColor.
const ICONS = {
  flame: ['...#...', '..##...', '..###..', '.#####.', '.##.##.', '.#...#.', '..###..'],
  play: ['.#.....', '.##....', '.###...', '.####..', '.###...', '.##....', '.#.....'],
  pause: ['.......', '.##.##.', '.##.##.', '.##.##.', '.##.##.', '.##.##.', '.......'],
  prev: ['.......', '...#...', '..##...', '.######', '..##...', '...#...', '.......'],
  next: ['.......', '...#...', '...##..', '######.', '...##..', '...#...', '.......'],
  check: ['.......', '......#', '.....##', '#...##.', '##.##..', '.###...', '..#....'],
  cross: ['.......', '.##.##.', '..###..', '...#...', '..###..', '.##.##.', '.......'],
  bulb: ['..###..', '.#...#.', '.#...#.', '.#...#.', '..#.#..', '..###..', '..###..'],
  star: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'],
  replay: ['..####.', '.#...##', '#....##', '#......', '#.....#', '.#...#.', '..###..'],
  link: ['.......', '...####', '.....##', '....#.#', '...#..#', '..#....', '.#.....'],
} as const
export type IconName = keyof typeof ICONS

export function Icon({ name, size = 14 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 7 7" aria-hidden="true" shapeRendering="crispEdges" className="icon">
      {ICONS[name].flatMap((row, y) => [...row].map((c, x) => (c === '#' ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="currentColor" /> : null)))}
    </svg>
  )
}

/** Display digits/letters built cell by cell from the same 3x5 font as the animations. */
export function PixText({ text, cell = 4, className }: { text: string; cell?: number; className?: string }) {
  const chars = [...text.toUpperCase()]
  const w = chars.length * 4 - 1
  return (
    <svg width={w * cell} height={5 * cell} viewBox={`0 0 ${w} 5`} shapeRendering="crispEdges" className={`pixtext ${className ?? ''}`} aria-label={text} role="img">
      {chars.flatMap((ch, k) =>
        (FONT[ch] ?? FONT['?']).split('/').flatMap((row, y) =>
          [...row].map((p, x) => (p === '#' ? <rect key={`${k}-${x}-${y}`} x={k * 4 + x} y={y} width="1" height="1" fill="currentColor" /> : null)),
        ),
      )}
    </svg>
  )
}

/** Row of square cells, `filled` of `total` filled. Used for difficulty, Leitner box, session budget. */
export function Cells({ filled, total, ink = 'k', label }: { filled: number; total: number; ink?: string; label: string }) {
  return (
    <span className="cells" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, i) => <i key={i} className={i < filled ? `on ink-${ink}` : ''} />)}
    </span>
  )
}
