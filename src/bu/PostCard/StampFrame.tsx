import type { ReactNode } from 'react';

import { PAPER, STAMP_RED } from './stampArt';

const HOLE = '#d6c9b6';

const HORIZONTAL_HOLES = [6, 14, 22, 30, 38, 46, 54, 62, 70, 78, 86];
const VERTICAL_HOLES = [...HORIZONTAL_HOLES, 94];

/**
 * The shared postage-stamp shell: paper, perforated edges, red border and
 * the POSTAGE label. Each stamp draws its own artwork as children, in the
 * 90×105 viewBox.
 */
export function StampFrame({ children }: { children: ReactNode }) {
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <svg
        viewBox="0 0 90 105"
        width="90"
        height="105"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: 'block' }}
      >
        <rect x="1" y="1" width="88" height="103" fill={PAPER} rx="1" />

        {HORIZONTAL_HOLES.map((x) => (
          <circle key={`t${x}`} cx={x} cy={1} r={3.5} fill={HOLE} />
        ))}
        {HORIZONTAL_HOLES.map((x) => (
          <circle key={`b${x}`} cx={x} cy={104} r={3.5} fill={HOLE} />
        ))}
        {VERTICAL_HOLES.map((y) => (
          <circle key={`l${y}`} cx={1} cy={y} r={3.5} fill={HOLE} />
        ))}
        {VERTICAL_HOLES.map((y) => (
          <circle key={`r${y}`} cx={89} cy={y} r={3.5} fill={HOLE} />
        ))}

        <rect x="5" y="5" width="80" height="95" fill="none" stroke={STAMP_RED} strokeWidth="2" rx="1" />
        <rect x="6" y="6" width="78" height="82" fill={PAPER} />

        {children}

        <text
          x="45"
          y="96"
          fontFamily="'Playfair Display', serif"
          fontSize="7.5"
          fill={STAMP_RED}
          textAnchor="middle"
          letterSpacing="1.8"
          fontWeight="400"
        >
          POSTAGE
        </text>
      </svg>
    </div>
  );
}
