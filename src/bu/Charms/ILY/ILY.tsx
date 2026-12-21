import './ILY.css';

interface Letter {
  char: string;
  top: string;
  left: string;
  /** Degrees. */
  rotate: number;
  /** Font size, in vmin. */
  size: string;
}

const LETTERS: readonly Letter[] = [
  { char: 'i', top: '5%', left: '42%', rotate: -5, size: '8vmin' },
  { char: 'l', top: '22%', left: '8%', rotate: -8, size: '13vmin' },
  { char: 'o', top: '32%', left: '35%', rotate: 3, size: '14vmin' },
  { char: 'v', top: '28%', left: '58%', rotate: -4, size: '13vmin' },
  { char: 'e', top: '18%', left: '76%', rotate: 6, size: '10vmin' },
  { char: 'y', top: '62%', left: '6%', rotate: -10, size: '13vmin' },
  { char: 'o', top: '65%', left: '38%', rotate: 5, size: '13vmin' },
  { char: 'u', top: '64%', left: '68%', rotate: -3, size: '13vmin' },
];

/** One hand-cut letter on notebook paper. */
function LetterCutout({ char, top, left, rotate, size }: Letter) {
  return (
    <div
      className="letter-cutout"
      style={{ top, left, transform: `rotate(${rotate}deg)`, fontSize: size }}
    >
      <span aria-hidden="true">{char}</span>
    </div>
  );
}

/** The scattered "i love you" composition, with a textured crayon feel. */
export default function ILY() {
  return (
    <div className="ily-canvas">
      {/* SVG Definitions for textures and rough edges */}
      <svg className="ily-svg-filters" xmlns="http://www.w3.org/2000/svg">
        <defs>
          {/* Crayon/pencil grain filter */}
          <filter
            id="crayon-texture"
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            filterUnits="objectBoundingBox"
          >
            {/* Edge displacement for roughness */}
            <feTurbulence
              type="turbulence"
              baseFrequency="0.65"
              numOctaves="3"
              result="noise"
            />
            <feDisplacementMap in="SourceGraphic" in2="noise" scale="3" result="roughEdges" />
            
            {/* Inner grain texture */}
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.9"
              numOctaves="4"
              result="grain"
            />
            <feComposite operator="in" in="grain" in2="roughEdges" result="grainedLetter" />
            
            {/* Blend grain with color to keep it deep red but textured */}
            <feColorMatrix
              in="grainedLetter"
              type="matrix"
              values="0 0 0 0 0.75
                      0 0 0 0 0.16
                      0 0 0 0 0.17
                      0 0 0 1 0"
              result="coloredGrain"
            />
            <feBlend in="coloredGrain" in2="roughEdges" mode="multiply" />
          </filter>
        </defs>
      </svg>

      {LETTERS.map((letter, index) => (
        <LetterCutout key={`${letter.char}-${index}`} {...letter} />
      ))}
    </div>
  );
}
