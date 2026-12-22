import type { CSSProperties, ReactNode } from "react";
import { heartPath } from "../anniversary/lib/rough";
import { tornPolygon } from "../anniversary/lib/torn";
import { Ink } from "./ink";
import { CRAYON, PAINT, PEN } from "./pens";
import s from "./scrapbook.module.css";

/* Every piece is drawn for this scrapbook; nothing is traced from the
   reference board. Each piece fills the width its parent gives it, and
   type is sized in --u (1% of the stage width). */

type TapeTone = "pink" | "kraft" | "red" | "mint" | "clear";

/* ------------------------------------------------------------------ */
/* Tape                                                                */
/* ------------------------------------------------------------------ */

export function Tape({
  tone = "pink",
  angle = -4,
  style,
}: {
  tone?: TapeTone;
  angle?: number;
  style?: CSSProperties;
}) {
  return (
    <span
      className={`${s.tape} ${s[`tape_${tone}`]}`}
      style={{ "--tape-r": `${angle}deg`, ...style } as CSSProperties}
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Photos                                                              */
/* ------------------------------------------------------------------ */

export function Polaroid({
  src,
  caption,
  alt,
  tape = "pink",
  tapeAngle = -6,
  back,
  flipped = false,
  scribble = false,
}: {
  src: string;
  caption: string;
  alt: string;
  tape?: TapeTone;
  tapeAngle?: number;
  /** A note written on the back; tapping the photo turns it over. */
  back?: ReactNode;
  flipped?: boolean;
  /** A red pen heart scribbled over the corner of the print. */
  scribble?: boolean;
}) {
  return (
    <figure className={s.polaroid} data-flipped={flipped ? "true" : undefined}>
      <Tape tone={tape} angle={tapeAngle} />
      <div className={s.flipInner}>
        <div className={`${s.paperGrain} ${s.polaroidFront}`}>
          <div className={s.photo}>
            <img src={src} alt={alt} draggable={false} />
          </div>
          <figcaption>{caption}</figcaption>
          {scribble && (
            <Ink
              id={`polaroid-scribble-${src}`}
              box="0 0 100 100"
              className={s.photoScribble}
              draw
              pen={{ ...PEN, strokeWidth: 2.4, wobble: 1.5 }}
              parts={[{ d: heartPath(50, 50, 70, 64) }, { d: heartPath(50, 50, 76, 70), seed: 21, opacity: 0.7 }]}
            />
          )}
        </div>
        {back && (
          <div className={`${s.paperGrain} ${s.polaroidBack}`} aria-hidden={!flipped}>
            {back}
          </div>
        )}
      </div>
      {back && !flipped && <span className={s.flipHint}>tap to turn over</span>}
    </figure>
  );
}

export function PhotoStrip({ srcs }: { srcs: string[] }) {
  return (
    <figure className={`${s.paperGrain} ${s.strip}`}>
      <Tape tone="clear" angle={3} />
      {srcs.map((src, i) => (
        <div key={src} className={s.photo}>
          <img src={src} alt={`Photo booth picture ${i + 1} of us`} draggable={false} />
        </div>
      ))}
      <figcaption>
        us <span className={s.red}>&lt;3</span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Paper                                                               */
/* ------------------------------------------------------------------ */

/** A pink paper heart, cut out by hand, with the message running out of room. */
export function HeartNote() {
  return (
    <div className={s.heartNote}>
      <svg viewBox="0 0 200 184" className={s.heartPaper} aria-hidden="true">
        <defs>
          <filter id="heart-paper-grain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8" result="n" />
            <feColorMatrix in="n" values="0 0 0 0 0.55  0 0 0 0 0.2  0 0 0 0 0.25  0 0 0 0.22 0" />
            <feComposite in2="SourceGraphic" operator="in" />
            <feBlend in="SourceGraphic" mode="multiply" />
          </filter>
        </defs>
        <path d={heartPath(100, 92, 192, 178)} fill="#f3a7b5" filter="url(#heart-paper-grain)" />
      </svg>
      <Ink
        id="heart-note-edge"
        box="0 0 200 184"
        className={s.heartNoteEdge}
        pen={{ ...PEN, wobble: 0.8, bowing: 0.3, strokeWidth: 1.6 }}
        draw
        parts={[{ d: heartPath(100, 92, 176, 162) }, { d: heartPath(100, 92, 176, 162), seed: 9, opacity: 0.5 }]}
      />
      <p>
        i have so so so much love for you in my heart that it doesn&rsquo;t
      </p>
      <span className={s.heartNoteFit}>fit.</span>
    </div>
  );
}

/** Two stick figures holding hands, in crayon on a torn sketchbook page. */
export function CrayonCouple() {
  return (
    <div className={`${s.paperGrain} ${s.sketchPage}`} style={{ clipPath: tornPolygon(21, 9, 1.4) }}>
      <div className={s.crayonCouple}>
        <Ink
          id="crayon-couple-heart"
          box="0 0 200 186"
          pen={{ ...CRAYON, strokeWidth: 3.4 }}
          draw
          parts={[{ d: heartPath(100, 98, 182, 166) }]}
        />
        <Ink
          id="crayon-couple-people"
          box="0 0 200 186"
          pen={{ ...PEN, wobble: 1.4, bowing: 0.5, strokeWidth: 2.8 }}
          draw
          parts={[
            /* him */
            { circle: [78, 80, 24] },
            { d: "M78 92 78 126" },
            { d: "M78 126 68 150M78 126 88 150" },
            { d: "M78 102 62 114M78 102 100 112" },
            /* her, with a skirt */
            { circle: [122, 80, 24] },
            { d: "M122 92 110 128 134 128Z" },
            { d: "M117 128 115 150M127 128 129 150" },
            { d: "M120 102 100 112M124 102 138 114" },
            /* smiles and her hair */
            { d: "M72 83c3 3 9 3 12 0M116 83c3 3 9 3 12 0", strokeWidth: 2, wobble: 0.6 },
            { d: "M110 76c-2 8 0 16 4 20M134 76c2 8 0 16-4 20", strokeWidth: 2.2, wobble: 0.8 },
          ]}
        />
        <svg viewBox="0 0 200 186" aria-hidden="true">
          <path d={heartPath(100, 50, 20)} fill="currentColor" />
          <path d={heartPath(119, 36, 11)} fill="currentColor" opacity="0.8" />
        </svg>
      </div>
    </div>
  );
}

/** Airmail envelope. Tap it and the flap folds back and a note slides out. */
export function HugEnvelope({ open }: { open: boolean }) {
  return (
    <div className={s.envelope} data-open={open ? "true" : undefined}>
      <div className={s.envBack} />
      <div className={`${s.paperGrain} ${s.envNote}`}>
        <p>
          consider this a really long,
          <br />
          really tight hug.
        </p>
        <p className={s.envNoteSign}>squeeze ♥</p>
      </div>
      <div className={s.envPocket}>
        <p className={s.envText}>
          open when you
          <br />
          need a <span className={s.red}>hug</span>
        </p>
        <span className={s.envStamp} aria-hidden="true">
          ♥
        </span>
      </div>
      <div className={s.envFlap} aria-hidden="true">
        <span className={s.envSeal}>♥</span>
      </div>
      <span className={s.envTap} aria-hidden="true">
        {open ? "tap to close" : "tap me"}
      </span>
    </div>
  );
}

export function NewsClipping() {
  return (
    <article className={s.clipping} style={{ clipPath: tornPolygon(7, 10, 1.6) }}>
      <p className={s.clipKicker}>
        <span>The Daily Heart</span>
        <span>Vol. 1 · No. 1</span>
      </p>
      <h3>Local boy still hopelessly in love</h3>
      <div className={s.clipCols}>
        <div className={s.clipPhoto} aria-hidden="true">
          <span>♥</span>
        </div>
        <p>
          Sources close to the couple confirm he smiles at his phone every time
          she texts. Experts say there is no known cure. He has not asked for one.
        </p>
      </div>
    </article>
  );
}

/** Our own playing card: an ace of hearts that only ever says one thing. */
export function LoveCard() {
  return (
    <div className={s.loveCard}>
      <div className={s.cardFace}>
        <span className={`${s.cardIndex} ${s.cardIndexTop}`}>
          A<small>♥</small>
        </span>
        <span className={`${s.cardIndex} ${s.cardIndexBottom}`}>
          A<small>♥</small>
        </span>
        <svg viewBox="0 0 120 112" className={s.cardHeart} aria-hidden="true">
          <path d={heartPath(60, 56, 112, 104)} />
        </svg>
        <p className={s.cardWords}>
          love you
          <span>more</span>
        </p>
      </div>
    </div>
  );
}

/** Torn notebook page with a short line. */
export function TornNote({ children, seed = 3 }: { children: ReactNode; seed?: number }) {
  return (
    <div className={s.tornNote} style={{ clipPath: tornPolygon(seed, 8, 1.4) }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stickers: a white die-cut edge and a little shine                   */
/* ------------------------------------------------------------------ */

export function StickerLabel({ children }: { children: ReactNode }) {
  return (
    <div className={`${s.sticker} ${s.label}`}>
      <span>{children}</span>
    </div>
  );
}

export function SpeechBubble({ children }: { children: ReactNode }) {
  return (
    <div className={`${s.sticker} ${s.bubble}`}>
      <svg viewBox="0 0 160 124" className={s.bubbleShape} aria-hidden="true">
        <path d="M80 6c41 0 74 21 74 48s-31 47-72 47c-8 0-16-1-23-3L20 118l13-27C16 82 6 69 6 54 6 27 39 6 80 6Z" />
      </svg>
      <p>{children}</p>
    </div>
  );
}

/** A lipstick kiss: upper and lower lip, with creases. */
export function Kiss({ tone = "#ab1223", id }: { tone?: string; id: string }) {
  const grain = `kiss-grain-${id}`;
  return (
    <svg viewBox="0 0 120 70" className={s.kiss} aria-hidden="true">
      <defs>
        <filter id={grain} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.1" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g fill={tone} filter={`url(#${grain})`}>
        <path d="M6 34C18 20 34 10 46 12c6 1 10 5 14 9 4-4 8-8 14-9 12-2 28 8 40 22-14 3-34 4-54 3S20 37 6 34Z" />
        <path d="M8 38c18 2 34 3 52 3s34-1 52-3C102 54 82 64 60 64S18 54 8 38Z" />
      </g>
      <g stroke="#5c0712" strokeWidth="0.9" fill="none" opacity="0.4">
        <path d="M24 30c8 2 18 4 28 5M70 35c10-1 18-3 26-5M30 48c8 4 18 6 30 6s22-2 30-6M40 54c6 2 13 3 20 3" />
      </g>
    </svg>
  );
}

const CANDY = [
  { text: ["BE", "MINE"], fill: "#f6c3cf", ink: "#c23552", x: 0, y: 4, r: -12 },
  { text: ["MY", "GIRL"], fill: "#fbe1a6", ink: "#c0573a", x: 50, y: 0, r: 10 },
  { text: ["XO", "XO"], fill: "#c9e8d4", ink: "#2f7d55", x: 12, y: 48, r: 6 },
  { text: ["U +", "ME"], fill: "#d8d1f4", ink: "#5a46a8", x: 56, y: 50, r: -8 },
];

export function CandyHearts() {
  return (
    <div className={s.candies}>
      {CANDY.map((h) => (
        <div
          key={h.text.join("")}
          className={s.candy}
          style={{ left: `${h.x}%`, top: `${h.y}%`, "--r": `${h.r}deg`, color: h.ink } as CSSProperties}
        >
          <svg viewBox="0 0 100 92" aria-hidden="true">
            <path d={heartPath(50, 46, 96, 88)} fill={h.fill} />
            <path d={heartPath(50, 44, 78, 70)} fill="none" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.5" />
          </svg>
          <span>
            {h.text[0]}
            <br />
            {h.text[1]}
          </span>
        </div>
      ))}
    </div>
  );
}

export function Matchbox() {
  return (
    <div className={s.matchbox}>
      <div className={s.matches} aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <div className={s.matchboxTray} aria-hidden="true" />
      <div className={s.matchboxFace}>
        <span className={s.matchTop}>you&rsquo;re my</span>
        <span className={s.matchBig}>PERFECT</span>
        <span className={s.matchBig}>MATCH</span>
        <span className={s.matchFoot}>strike anywhere ♥</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Doodles and decoration                                              */
/* ------------------------------------------------------------------ */

export function Tulips() {
  const tulip = (x: number, y: number, seed: number) => ({
    d: `M${x - 12} ${y}c0-12 4-20 6-22l6 8 6-8c2 2 6 10 6 22 0 9-6 14-12 14s-12-5-12-14Z`,
    seed,
  });
  return (
    <div className={s.tulips}>
      <Ink
        id="tulip-stems"
        box="0 0 140 190"
        pen={{ ...PEN, stroke: "#3f6b45", strokeWidth: 2.6, wobble: 1.4 }}
        parts={[
          { d: "M70 150C70 110 66 80 50 54M70 150c0-40 0-70 2-92M70 150c2-40 10-66 24-86" },
          { d: "M62 120c-14-8-22-22-22-34 10 6 18 18 22 34Z", fill: "#5c8f63", fillStyle: "solid" },
          { d: "M78 116c12-10 22-20 26-32-12 6-22 18-26 32Z", fill: "#5c8f63", fillStyle: "solid" },
        ]}
      />
      <Ink
        id="tulip-heads"
        box="0 0 140 190"
        pen={{ ...PAINT, wobble: 1.2 }}
        className={s.tulipHeads}
        parts={[tulip(50, 50, 3), tulip(72, 42, 5), tulip(96, 58, 9)]}
      />
      <svg viewBox="0 0 140 190" aria-hidden="true">
        <path d="M32 110 108 102 82 188 62 188Z" fill="#cfa57b" />
        <path d="M32 110 108 102 100 126 44 132Z" fill="#e1bd94" />
        <path d="M54 136 70 186M86 128 76 186" stroke="#b08458" strokeWidth="1" opacity="0.6" />
      </svg>
      <Ink
        id="tulip-bow"
        box="0 0 140 190"
        pen={{ ...PEN, stroke: "#ab1223", strokeWidth: 3, wobble: 1.2 }}
        parts={[{ d: "M72 146c-14-10-24-2-14 6 6 4 12 0 14-6 2 6 8 10 14 6 10-8 0-16-14-6M72 146c-4 10-8 18-14 24M72 146c4 10 8 18 14 24" }]}
      />
    </div>
  );
}

export function DiscoBall() {
  const tiles: ReactNode[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 10; col++) {
      const shade = (row * 7 + col * 13) % 5;
      tiles.push(
        <rect
          key={`${row}-${col}`}
          x={10 + col * 8}
          y={10 + row * 10}
          width={7}
          height={9}
          fill={["#f4f1ef", "#d9d4d1", "#b9b2ae", "#fbe2e7", "#9c9490"][shade]}
        />,
      );
    }
  }
  return (
    <div className={s.disco}>
      <span className={s.discoString} aria-hidden="true" />
      <svg viewBox="0 0 100 100" className={s.discoBall} aria-hidden="true">
        <defs>
          <clipPath id="disco-clip">
            <circle cx="50" cy="50" r="40" />
          </clipPath>
          <radialGradient id="disco-shade" cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.6" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#3a2a2a" stopOpacity="0.5" />
          </radialGradient>
        </defs>
        <g clipPath="url(#disco-clip)">
          <g className={s.discoTiles}>{tiles}</g>
        </g>
        <circle cx="50" cy="50" r="40" fill="url(#disco-shade)" />
        <circle cx="50" cy="50" r="40" fill="none" stroke="#6f6763" strokeWidth="1.2" />
      </svg>
      {[0, 1, 2].map((i) => (
        <span key={i} className={s.glint} style={{ "--i": i } as CSSProperties} aria-hidden="true">
          ✦
        </span>
      ))}
    </div>
  );
}

/** Pennant garland across the top of the page. */
export function Bunting({ count = 17 }: { count?: number }) {
  const colors = ["#ab1223", "#f4c7cf", "#c9a27a", "#e07a8b", "#fff5ec"];
  const W = 1000;
  const step = W / count;
  const sag = (x: number) => 14 + Math.sin((x / W) * Math.PI) * 26;
  return (
    <svg viewBox={`0 0 ${W} 90`} preserveAspectRatio="none" className={s.bunting} aria-hidden="true">
      <path d={`M0 14 Q ${W / 2} ${14 + 26 * 2} ${W} 14`} fill="none" stroke="#7a5c45" strokeWidth="1.4" />
      {Array.from({ length: count }, (_, i) => {
        const x = step * i + step * 0.14;
        const w = step * 0.72;
        const y = sag(x + w / 2);
        return (
          <g
            key={i}
            className={s.pennant}
            style={{ "--i": i, transformOrigin: `${x + w / 2}px ${y}px` } as CSSProperties}
          >
            <path d={`M${x} ${y - 2} L${x + w} ${y + 2} L${x + w / 2} ${y + 34}Z`} fill={colors[i % colors.length]} />
          </g>
        );
      })}
    </svg>
  );
}

/** "LOVE" in fat silver foil balloon letters on strings. */
export function LoveBalloons() {
  return (
    <div className={s.balloons} aria-label="Silver balloon letters spelling love" role="img">
      {"LOVE".split("").map((c, i) => (
        <span key={i} className={s.balloon} style={{ "--i": i } as CSSProperties}>
          {c}
        </span>
      ))}
    </div>
  );
}

/** Arrow pointing at the letter, with a note. */
export function ReadMe() {
  return (
    <div className={s.readMe}>
      <p>read this one first :)</p>
      <Ink
        id="read-me-arrow"
        box="0 0 120 60"
        draw
        pen={{ ...PEN, strokeWidth: 2.4, wobble: 1.6 }}
        parts={[{ d: "M114 8c-20 30-60 40-100 34" }, { d: "M28 30 12 42 26 54" }]}
      />
    </div>
  );
}

export function SquiggleHeart({ id }: { id: string }) {
  return (
    <Ink
      id={`squiggle-heart-${id}`}
      box="0 0 80 74"
      draw
      className={s.squiggleHeart}
      pen={{ ...PEN, strokeWidth: 2.4, wobble: 2 }}
      parts={[
        { d: heartPath(40, 38, 64, 58) },
        { d: heartPath(40, 39, 52, 46), strokeWidth: 1.4, seed: 31, opacity: 0.6 },
      ]}
    />
  );
}

export function StarScatter({ id }: { id: string }) {
  return (
    <Ink
      id={`stars-${id}`}
      box="0 0 120 90"
      draw
      className={s.stars}
      pen={{ ...PEN, strokeWidth: 1.8, wobble: 1.6 }}
      parts={[
        { d: "M24 10 28 24 42 26 30 34 34 48 24 40 14 48 18 34 6 26 20 24Z" },
        { d: "M84 40l3 9 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z", seed: 51 },
        { d: "M60 74v12M54 80h12M100 14v8M96 18h8", seed: 52 },
      ]}
    />
  );
}
