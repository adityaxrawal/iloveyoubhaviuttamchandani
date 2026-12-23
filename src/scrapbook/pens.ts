import type { Pen } from "../anniversary/lib/rough";

/** Ballpoint in the current text colour. */
export const PEN: Pen = { wobble: 3, bowing: 1.1, stroke: "currentColor", seed: 7 };
/** Waxy crayon: heavy, very loose, doubled. */
export const CRAYON: Pen = {
  wobble: 5.5,
  bowing: 2.2,
  stroke: "currentColor",
  strokeWidth: 3,
  seed: 13,
};
/** Solid fill with a scruffy edge, like paint or marker. */
export const PAINT: Pen = {
  wobble: 2.2,
  bowing: 0.8,
  stroke: "currentColor",
  fill: "currentColor",
  fillStyle: "solid",
  seed: 19,
};
/** Crayon scribble fill: zig-zag strokes inside the outline. */
export const SCRIBBLE: Pen = {
  wobble: 3.5,
  bowing: 1.5,
  stroke: "currentColor",
  fill: "currentColor",
  fillStyle: "zigzag",
  hachureGap: 3.2,
  fillWeight: 1.6,
  seed: 29,
};
