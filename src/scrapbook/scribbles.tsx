import type { CSSProperties } from "react";
import { heartPath } from "../anniversary/lib/rough";
import { Ink } from "./ink";
import { PEN } from "./pens";
import d from "./scribbles.module.css";

/*
 * Pieces drawn the way the little house and the gift box are: one red
 * ballpoint on the page, with the words handwritten beside the drawing.
 * Everything is sketched through roughjs, so no line is perfectly straight.
 */

const LINE = { ...PEN, strokeWidth: 2.3, wobble: 1.1, bowing: 0.6 };
const FINE = { ...PEN, strokeWidth: 1.5, wobble: 1.4, bowing: 0.8 };

/* ------------------------------------------------------------------ */
/* "i have so so so much love for you in my heart that it doesn't fit."  */
/* ------------------------------------------------------------------ */

/** Short pen hatching down the left lobe, like shading in a notebook. */
const HEART_HATCH = Array.from({ length: 9 }, (_, i) => {
  const x = 34 + i * 7;
  const top = 40 + Math.abs(i - 3) * 3;
  return { d: `M${x} ${top + 4}L${x - 12} ${top + 22 + i * 2}` };
});

export function ScribbleHeartNote() {
  return (
    <div className={d.heartNote}>
      <Ink
        id="scribble-heart"
        box="0 0 240 220"
        className={d.art}
        draw
        pen={LINE}
        parts={[
          { d: heartPath(116, 108, 214, 196) },
          { d: heartPath(116, 108, 208, 190), seed: 31, opacity: 0.55 },
          ...HEART_HATCH.map((h) => ({ ...h, ...FINE, opacity: 0.6 })),
          /* the words spill out past the point of the heart */
          { d: "M150 196C164 206 176 208 190 202", ...FINE },
          { d: "M182 196 191 202 183 209", ...FINE },
        ]}
      />
      <p className={d.heartWords}>
        i have so so so much love for you in my heart that it doesn&rsquo;t
      </p>
      <span className={d.heartFit}>fit.</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* "you're my perfect match"                                            */
/* ------------------------------------------------------------------ */

const MATCH_HEADS: [number, number][] = [
  [118, 44],
  [138, 38],
  [158, 36],
  [178, 40],
];

export function ScribbleMatchbox() {
  return (
    <div className={d.match}>
      <Ink
        id="scribble-matchbox"
        box="0 0 240 190"
        className={d.art}
        draw
        pen={LINE}
        parts={[
          /* the sleeve, drawn as a box in perspective */
          { d: "M20 92 140 82 148 160 28 172Z" },
          { d: "M140 82 168 92 174 166 148 160" },
          /* the drawer pulled out to the right */
          { d: "M104 62 214 56 220 104 108 112" },
          { d: "M214 56 228 64 232 108 220 104" },
          /* matches standing in the drawer */
          ...MATCH_HEADS.map(([x, y], i) => ({ d: `M${x - 6 + i} ${y + 34}L${x} ${y + 6}`, ...FINE })),
          /* the striking strip, hatched */
          ...Array.from({ length: 8 }, (_, i) => ({
            d: `M${144 + (i % 2)} ${96 + i * 8}L${168 + (i % 2)} ${100 + i * 8}`,
            ...FINE,
            opacity: 0.55,
          })),
          /* one match struck, lying out front, with a heart for a flame */
          { d: "M8 182 66 174", ...FINE },
          { d: heartPath(76, 160, 20, 19), ...FINE },
          { d: "M70 146C66 136 76 132 72 122", ...FINE, opacity: 0.6 },
        ]}
      />
      <svg viewBox="0 0 240 190" className={d.art} aria-hidden="true">
        {MATCH_HEADS.map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y + 2} rx="6.5" ry="7.5" className={d.matchHead} style={{ "--i": i } as CSSProperties} />
        ))}
        <ellipse cx="70" cy="175" rx="7" ry="5" className={d.matchHead} />
      </svg>
      <p className={d.matchWords}>
        <span>you&rsquo;re my</span>
        <b>perfect</b>
        <b>match</b>
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* "open when you need a hug" — tap it and the note slides out          */
/* ------------------------------------------------------------------ */

export function ScribbleEnvelope({ open }: { open: boolean }) {
  return (
    <div className={d.env} data-open={open ? "true" : undefined}>
      {/* paper fill behind the drawing, so the note hides inside */}
      <svg viewBox="0 0 240 180" className={d.art} aria-hidden="true">
        <rect x="20" y="50" width="200" height="118" className={d.envPaper} />
      </svg>

      <div className={d.envNote}>
        <p>
          consider this a really long, really tight hug.
        </p>
        <span>squeeze ♥</span>
      </div>

      <svg viewBox="0 0 240 180" className={d.art} aria-hidden="true">
        <polygon points="20,50 120,118 220,50 220,168 20,168" className={d.envPaper} />
        <polygon points="20,50 120,118 220,50" className={`${d.envPaper} ${d.envFlapFill}`} />
      </svg>

      <Ink
        id="scribble-envelope"
        box="0 0 240 180"
        className={d.art}
        draw
        pen={LINE}
        parts={[
          { d: "M20 50 220 50 220 168 20 168Z" },
          { d: "M20 168 98 108M220 168 142 108", ...FINE },
        ]}
      />
      <Ink id="scribble-env-flap" box="0 0 240 180" className={`${d.art} ${d.envFlapShut}`} draw pen={LINE} parts={[{ d: "M20 50 120 118 220 50" }]} />
      <Ink id="scribble-env-flap-open" box="0 0 240 180" className={`${d.art} ${d.envFlapOpen}`} pen={LINE} parts={[{ d: "M20 50 120 -10 220 50" }]} />

      <svg viewBox="0 0 240 180" className={`${d.art} ${d.envSeal}`} aria-hidden="true">
        <path d={heartPath(120, 116, 26, 24)} />
      </svg>

      <p className={d.envWords}>
        open when you need a <b>hug</b>
      </p>
      <span className={d.envTap}>{open ? "tap to close" : "tap me"}</span>
    </div>
  );
}
