/** Where the record's groove runs: from the outer edge in towards the label. */
export const GROOVE_OUTER = 0.94;
export const GROOVE_INNER = 0.4;
export const GROOVE_TURNS = 9;

/**
 * The point on the groove `t` of the way through the year (0 = first day,
 * 1 = last), in a unit circle. Records play from the outside in, so the
 * year does too.
 */
export function groovePoint(t: number): { x: number; y: number; r: number; angle: number } {
  const r = GROOVE_OUTER - (GROOVE_OUTER - GROOVE_INNER) * t;
  const angle = -Math.PI / 2 + t * GROOVE_TURNS * Math.PI * 2;
  return { x: Math.cos(angle) * r, y: Math.sin(angle) * r, r, angle };
}

/*
 * Tonearm geometry, in percent of the record's width, matching Tonearm.tsx:
 * where the arm pivots, how long it is from pivot to needle, and the angle
 * its drawing starts at.
 */
const PIVOT = { x: 104.5, y: 3.96 };
const ARM_LENGTH = 80.9;
const CENTRE_DISTANCE = Math.hypot(PIVOT.x - 50, PIVOT.y - 50);
const CENTRE_BEARING = (Math.atan2(50 - PIVOT.y, 50 - PIVOT.x) * 180) / Math.PI;
const DRAWN_BEARING = 102.2;

/** Where the arm sits when it's lifted off the record. */
export const ARM_REST = -24;

/**
 * How far to turn the tonearm, in degrees, to put its needle in the groove
 * `t` of the way through the year.
 */
export function armAngle(t: number): number {
  const r = groovePoint(t).r * 50;
  const D = CENTRE_DISTANCE;
  const L = ARM_LENGTH;
  const cos = (D * D + L * L - r * r) / (2 * D * L);
  const theta = (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI;
  return CENTRE_BEARING - theta - DRAWN_BEARING;
}
