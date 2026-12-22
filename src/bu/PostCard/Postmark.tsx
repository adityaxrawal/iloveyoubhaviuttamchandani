const INK = '#c0392b';

/** y positions of the wavy cancellation lines. */
const WAVE_ROWS = [20, 29, 38, 47, 56];

export function Postmark() {
  return (
    <svg
      viewBox="0 0 90 80"
      width="76"
      height="68"
      xmlns="http://www.w3.org/2000/svg"
      style={{ opacity: 0.72 }}
    >
      <circle cx="40" cy="40" r="36" fill="none" stroke={INK} strokeWidth="2.2" />

      {/* Cancellation lines, running right through and past the circle */}
      <g>
        {WAVE_ROWS.map((y) => (
          <path
            key={y}
            d={`M 36 ${y} Q 50 ${y + 5} 62 ${y} Q 74 ${y - 5} 88 ${y}`}
            fill="none"
            stroke={INK}
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Dashed inner ring for the classic postmark look */}
      <circle cx="40" cy="40" r="30" fill="none" stroke={INK} strokeWidth="1" strokeDasharray="2 3" />
    </svg>
  );
}
