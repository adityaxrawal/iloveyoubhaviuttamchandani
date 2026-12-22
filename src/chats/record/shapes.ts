/** Where each day's star sits, in a unit square centred on (0, 0). */
export interface Point {
  x: number;
  y: number;
}

/** Deterministic pseudo-random number in [-1, 1) for star i. */
function jitter(i: number, salt: number): number {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return (v - Math.floor(v)) * 2 - 1;
}

/**
 * Archimedean spiral: the first day sits near the centre and the year
 * winds outward, so time reads from the middle of the sky to its edge.
 * A little jitter keeps it from looking drawn with a compass.
 */
export function spiralPoint(i: number, count: number, turns = 3.25): Point {
  const t = count > 1 ? i / (count - 1) : 0;
  const angle = t * turns * Math.PI * 2 - Math.PI / 2 + jitter(i, 1) * 0.02;
  const radius = 0.08 + 0.86 * t + jitter(i, 2) * 0.028;
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
}

function rawHeart(s: number): Point {
  const x = 16 * Math.sin(s) ** 3;
  const y = -(13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s));
  // The raw curve spans x in [-16, 16] and y in [-12, 17]; centre and scale it.
  return { x: x / 17, y: (y - 2.5) / 17 };
}

/** Cumulative arc length along the heart, sampled finely once. */
const HEART_SAMPLES = (() => {
  const n = 2000;
  const pts = Array.from({ length: n + 1 }, (_, k) => rawHeart((k / n) * Math.PI * 2));
  const lengths = [0];
  for (let k = 1; k <= n; k++) {
    lengths.push(lengths[k - 1] + Math.hypot(pts[k].x - pts[k - 1].x, pts[k].y - pts[k - 1].y));
  }
  return { pts, lengths, total: lengths[n] };
})();

/**
 * Classic parametric heart, traced from the dip at the top, clockwise.
 * Points are spaced evenly along the outline, so the year draws it in order
 * without bunching at the dip and the tip.
 */
export function heartPoint(i: number, count: number): Point {
  const target = (i / count) * HEART_SAMPLES.total;
  const { lengths, pts } = HEART_SAMPLES;
  let lo = 0;
  let hi = lengths.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (lengths[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return pts[lo];
}

export function lerpPoint(a: Point, b: Point, t: number): Point {
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Smooth start and end for the morph. */
export function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}
