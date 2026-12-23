import type { CSSProperties, ReactNode } from "react";
import { Tape } from "./pieces";
import { PaperTag } from "./stickers";
import p from "./prints.module.css";

/*
 * A little stack of illustration prints, Pinterest style: printed on
 * white paper, taped to the page, with the next prints peeking out from
 * under the top one. Tapping the stack sends the top print to the back.
 * The illustrations are the ones Aditya picked (see
 * public/scrapbook/art/CREDITS.md).
 */

/** How the prints under the top one sit: offset x, offset y (in % of the
    print) and tilt. Prints deeper than this wait out of sight. */
const UNDER = [
  { x: 0, y: 0, r: 0 },
  { x: 7, y: 5, r: 7 },
  { x: -6, y: 8, r: -6 },
];

export function PrintStack({
  srcs,
  top,
  ratio = "4 / 5",
  tape = "pink",
  tapeAngle = -5,
  tag,
  tagTilt = -4,
}: {
  srcs: readonly string[];
  /** How many times the stack has been tapped; the print shown on top. */
  top: number;
  /** Shape of the illustration inside its white border. */
  ratio?: string;
  tape?: "pink" | "kraft" | "red" | "mint" | "clear";
  tapeAngle?: number;
  tag?: ReactNode;
  tagTilt?: number;
}) {
  const n = srcs.length;
  return (
    <div className={p.stack} style={{ "--ratio": ratio } as CSSProperties}>
      <Tape tone={tape} angle={tapeAngle} />
      {srcs.map((src, i) => {
        const layer = (i - (top % n) + n) % n;
        const spot = UNDER[layer];
        return (
          <figure
            key={src}
            className={p.print}
            data-layer={layer}
            data-hidden={spot ? undefined : "true"}
            data-tuck={top > 0 && layer === n - 1 ? "true" : undefined}
            aria-hidden={layer !== 0}
            style={
              {
                "--dx": `${spot?.x ?? 0}%`,
                "--dy": `${spot?.y ?? 0}%`,
                "--dr": `${spot?.r ?? 0}deg`,
                zIndex: n - layer,
              } as CSSProperties
            }
          >
            <img src={src} alt={layer === 0 ? "An illustration of a couple in love" : ""} draggable={false} />
          </figure>
        );
      })}
      {tag && <PaperTag tilt={tagTilt}>{tag}</PaperTag>}
      {n > 1 && <span className={p.hint}>tap for the next one</span>}
    </div>
  );
}
