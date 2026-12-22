import type { CSSProperties, ReactNode } from "react";
import { heartPath } from "../anniversary/lib/rough";
import { tornPolygon } from "../anniversary/lib/torn";
import { Ink } from "./ink";
import { CRAYON, PAINT, PEN, SCRIBBLE } from "./pens";
import s from "./scrapbook.module.css";

/* Every piece is drawn for this scrapbook; nothing is traced from the
   reference board. Sizes come from the parent: each piece fills its width. */

/* ------------------------------------------------------------------ */
/* Tape                                                                */
/* ------------------------------------------------------------------ */

export function Tape({
  tone = "pink",
  style,
}: {
  tone?: "pink" | "kraft" | "red" | "mint";
  style?: CSSProperties;
}) {
  return <span className={`${s.tape} ${s[`tape_${tone}`]}`} style={style} aria-hidden="true" />;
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
}: {
  src: string;
  caption: string;
  alt: string;
  tape?: "pink" | "kraft" | "red" | "mint";
  tapeAngle?: number;
}) {
  return (
    <figure className={s.polaroid}>
      <Tape tone={tape} style={{ "--tape-r": `${tapeAngle}deg` } as CSSProperties} />
      <img src={src} alt={alt} draggable={false} loading="eager" />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export function PhotoStrip({ srcs }: { srcs: string[] }) {
  return (
    <figure className={s.strip}>
      <Tape tone="kraft" style={{ "--tape-r": "4deg" } as CSSProperties} />
      {srcs.map((src, i) => (
        <div key={src} className={s.stripFrame}>
          <img src={src} alt={`Photo booth picture ${i + 1} of us`} draggable={false} />
          <Ink
            id={`strip-heart-${i}`}
            box="0 0 20 20"
            className={s.stripHeart}
            pen={PAINT}
            parts={[{ d: heartPath(10, 10, 14), seed: 3 + i }]}
          />
        </div>
      ))}
      <figcaption>
        us <span className={s.red}>&lt;3!</span>
      </figcaption>
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* Paper                                                               */
/* ------------------------------------------------------------------ */

/** A big painted heart with the message running out of room. */
export function HeartNote() {
  return (
    <div className={s.heartNote}>
      <Ink
        id="heart-note-fill"
        box="0 0 200 184"
        className={s.heartNoteFill}
        pen={SCRIBBLE}
        parts={[{ d: heartPath(100, 92, 190, 176), hachureAngle: -32, hachureGap: 4.2 }]}
      />
      <Ink
        id="heart-note-edge"
        box="0 0 200 184"
        className={s.heartNoteEdge}
        pen={CRAYON}
        draw
        parts={[{ d: heartPath(100, 92, 190, 176) }]}
      />
      <p>
        i have so so so much love for you in my heart that it doesn&rsquo;t
      </p>
      <span className={s.heartNoteFit}>fit.</span>
    </div>
  );
}

/** Two stick figures holding hands inside a crayon heart. */
export function CrayonCouple() {
  return (
    <div className={s.crayonCouple}>
      <Ink
        id="crayon-couple-heart"
        box="0 0 200 186"
        pen={CRAYON}
        draw
        parts={[
          { d: heartPath(100, 96, 188, 174) },
          { d: heartPath(100, 96, 176, 162), strokeWidth: 2, seed: 41, opacity: 0.55 },
        ]}
      />
      <Ink
        id="crayon-couple-people"
        box="0 0 200 186"
        pen={{ ...PEN, wobble: 1.6, bowing: 0.6, strokeWidth: 2.6 }}
        draw
        parts={[
          /* him */
          { circle: [76, 76, 24] },
          { d: "M76 88 76 124" },
          { d: "M76 124 66 148M76 124 86 148" },
          { d: "M76 100 60 112M76 100 100 110" },
          /* her, with a skirt */
          { circle: [124, 76, 24] },
          { d: "M124 88 112 126 136 126Z" },
          { d: "M119 126 117 148M129 126 131 148" },
          { d: "M122 100 100 110M126 100 140 112" },
          /* smiles and her hair */
          { d: "M70 79c3 3 9 3 12 0M118 79c3 3 9 3 12 0", strokeWidth: 1.8, wobble: 0.8 },
          { d: "M112 72c-2 8 0 16 4 20M136 72c2 8 0 16-4 20", strokeWidth: 2, wobble: 1 },
          /* hearts above */
          { d: heartPath(100, 44, 18), fill: "currentColor", fillStyle: "solid" },
          { d: heartPath(117, 31, 10), fill: "currentColor", fillStyle: "solid", seed: 77 },
        ]}
      />
    </div>
  );
}

/** Airmail envelope that opens into a hug when tapped. */
export function HugEnvelope({ open }: { open: boolean }) {
  return (
    <div className={s.envelope} data-open={open ? "true" : undefined}>
      <div className={s.envNote}>
        <p>
          consider this a really long, really tight hug.
          <br />
          <span className={s.red}>squeeze ♥</span>
        </p>
      </div>
      <div className={s.envBody}>
        <p className={s.envText}>
          open when
          <br />
          you need a <span className={s.red}>hug</span> ♡
        </p>
        <span className={s.envStampDot} aria-hidden="true" />
      </div>
      <div className={s.envFlap} aria-hidden="true" />
    </div>
  );
}

export function NewsClipping() {
  return (
    <article className={s.clipping} style={{ clipPath: tornPolygon(7, 10, 2.2) }}>
      <p className={s.clipKicker}>Morning Edition · Hearts Section</p>
      <h3>Local boy still hopelessly in love</h3>
      <p className={s.clipBody}>
        Sources close to the couple confirm he smiles at his phone every time
        she texts. Experts say there is no known cure. He has not asked for one.
      </p>
      <div className={s.clipCols} aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} style={{ width: `${62 + ((i * 37) % 38)}%` }} />
        ))}
      </div>
    </article>
  );
}

/** Our own playing card: an ace of hearts that only ever says one thing. */
export function LoveCard() {
  return (
    <div className={s.loveCard}>
      <span className={`${s.cardIndex} ${s.cardIndexTop}`}>
        A<br />♥
      </span>
      <span className={`${s.cardIndex} ${s.cardIndexBottom}`}>
        A<br />♥
      </span>
      <Ink
        id="love-card-heart"
        box="0 0 120 112"
        className={s.cardHeart}
        pen={PAINT}
        parts={[{ d: heartPath(60, 56, 110, 102) }]}
      />
      <p className={s.cardWords}>
        love you
        <br />
        <span>more</span>
      </p>
      <p className={s.cardFoot}>no take-backs</p>
    </div>
  );
}

/** Torn notebook page with a short line. */
export function TornNote({ children, seed = 3 }: { children: ReactNode; seed?: number }) {
  return (
    <div className={s.tornNote} style={{ clipPath: tornPolygon(seed, 8, 1.8) }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stickers                                                            */
/* ------------------------------------------------------------------ */

export function StickerLabel({
  children,
  tone = "red",
}: {
  children: ReactNode;
  tone?: "red" | "ink" | "pink";
}) {
  return <div className={`${s.label} ${s[`label_${tone}`]}`}>{children}</div>;
}

export function SpeechBubble({ children }: { children: ReactNode }) {
  return (
    <div className={s.bubble}>
      <Ink
        id="bubble"
        box="0 0 160 120"
        className={s.bubbleShape}
        pen={{ ...PEN, fill: "#e9e4e1", fillStyle: "solid", strokeWidth: 2.2 }}
        parts={[{ d: "M80 8C120 8 152 28 152 54s-30 46-70 46c-8 0-16-1-23-3L24 116l12-26C18 82 8 68 8 54 8 28 40 8 80 8Z" }]}
      />
      <p>{children}</p>
    </div>
  );
}

/** A lipstick kiss. Two shapes, upper and lower lip, with a crease. */
export function Kiss({ tone = "#ab1223" }: { tone?: string }) {
  return (
    <svg viewBox="0 0 120 70" className={s.kiss} aria-hidden="true">
      <defs>
        <filter id="kiss-grain" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.15" />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g fill={tone} filter="url(#kiss-grain)">
        <path d="M6 34C18 20 34 10 46 12c6 1 10 5 14 9 4-4 8-8 14-9 12-2 28 8 40 22-14 3-34 4-54 3S20 37 6 34Z" />
        <path d="M8 38c18 2 34 3 52 3s34-1 52-3C102 54 82 64 60 64S18 54 8 38Z" />
      </g>
      <g stroke="#7a0b18" strokeWidth="1" fill="none" opacity="0.45">
        <path d="M24 30c8 2 18 4 28 5M70 35c10-1 18-3 26-5M30 48c8 4 18 6 30 6s22-2 30-6" />
      </g>
    </svg>
  );
}

export function CandyHearts() {
  const hearts: Array<{ text: string; fill: string; x: number; y: number; r: number }> = [
    { text: "BE MINE", fill: "#f7c6d0", x: 0, y: 6, r: -12 },
    { text: "MY GIRL", fill: "#fbe3b0", x: 46, y: 0, r: 9 },
    { text: "XOXO", fill: "#cdebd8", x: 20, y: 46, r: 4 },
    { text: "U + ME", fill: "#d9d3f3", x: 64, y: 44, r: -8 },
  ];
  return (
    <div className={s.candies}>
      {hearts.map((h) => (
        <div
          key={h.text}
          className={s.candy}
          style={{ left: `${h.x}%`, top: `${h.y}%`, "--r": `${h.r}deg` } as CSSProperties}
        >
          <svg viewBox="0 0 100 92" aria-hidden="true">
            <path d={heartPath(50, 46, 96, 88)} fill={h.fill} />
            <path d={heartPath(50, 44, 80, 72)} fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="3" />
          </svg>
          <span>{h.text}</span>
        </div>
      ))}
    </div>
  );
}

export function Matchbox() {
  return (
    <div className={s.matchbox}>
      <div className={s.matches} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <div className={s.matchboxFace}>
        <span className={s.matchTop}>the</span>
        <span className={s.matchBig}>PERFECT</span>
        <span className={s.matchBig}>MATCH</span>
        <span className={s.matchHeart}>♥</span>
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
        pen={{ ...PEN, stroke: "#3f6b45", strokeWidth: 2.4 }}
        draw
        parts={[
          { d: "M70 150C70 110 66 80 50 54M70 150c0-40 0-70 2-92M70 150c2-40 10-66 24-86" },
          { d: "M62 120c-14-8-22-22-22-34 10 6 18 18 22 34Z", fill: "#5c8f63", fillStyle: "solid" },
          { d: "M78 116c12-10 22-20 26-32-12 6-22 18-26 32Z", fill: "#5c8f63", fillStyle: "solid" },
        ]}
      />
      <Ink
        id="tulip-heads"
        box="0 0 140 190"
        pen={PAINT}
        className={s.tulipHeads}
        parts={[tulip(50, 50, 3), tulip(72, 42, 5), tulip(96, 58, 9)]}
      />
      <Ink
        id="tulip-wrap"
        box="0 0 140 190"
        pen={{ ...PAINT, stroke: "#8a6a4a", fill: "#c9a27a" }}
        parts={[{ d: "M34 112 106 104 80 186 64 186Z" }]}
      />
      <Ink
        id="tulip-bow"
        box="0 0 140 190"
        pen={{ ...PEN, stroke: "#ab1223", strokeWidth: 2.6 }}
        draw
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
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#3a2a2a" stopOpacity="0.45" />
          </radialGradient>
        </defs>
        <g clipPath="url(#disco-clip)" className={s.discoTiles}>
          {tiles}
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
export function Bunting({ count = 15 }: { count?: number }) {
  const colors = ["#ab1223", "#f4c7cf", "#c9a27a", "#e07a8b", "#fff5ec"];
  const W = 1000;
  const step = W / count;
  const sag = (x: number) => 18 + Math.sin((x / W) * Math.PI) * 34;
  return (
    <svg viewBox={`0 0 ${W} 110`} preserveAspectRatio="none" className={s.bunting} aria-hidden="true">
      <path
        d={`M0 18 Q ${W / 2} ${18 + 34 * 2} ${W} 18`}
        fill="none"
        stroke="#7a5c45"
        strokeWidth="1.6"
      />
      {Array.from({ length: count }, (_, i) => {
        const x = step * i + step * 0.12;
        const w = step * 0.76;
        const y = sag(x + w / 2);
        return (
          <g
            key={i}
            className={s.pennant}
            style={{ "--i": i, transformOrigin: `${x + w / 2}px ${y}px` } as CSSProperties}
          >
            <path d={`M${x} ${y - 2} L${x + w} ${y + 2} L${x + w / 2} ${y + 46}Z`} fill={colors[i % colors.length]} />
          </g>
        );
      })}
    </svg>
  );
}

/** "LOVE" in fat silver balloon letters. */
export function LoveBalloons() {
  return (
    <div className={s.balloons} aria-label="Silver balloon letters spelling love">
      {"LOVE".split("").map((c, i) => (
        <span key={i} style={{ "--i": i } as CSSProperties}>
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
        pen={{ ...PEN, strokeWidth: 2.2 }}
        parts={[
          { d: "M6 10c20 30 60 40 100 34" },
          { d: "M92 34 108 44 94 56" },
        ]}
      />
    </div>
  );
}

export function SquiggleHeart({ tone = "#ab1223", id }: { tone?: string; id: string }) {
  return (
    <Ink
      id={`squiggle-heart-${id}`}
      box="0 0 80 74"
      draw
      className={s.squiggleHeart}
      style={{ color: tone }}
      pen={{ ...PEN, strokeWidth: 2.4 }}
      parts={[
        { d: heartPath(40, 38, 64, 58) },
        { d: "M10 70c10-6 20 4 30-2s18-8 30 0", strokeWidth: 1.6, seed: 31 },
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
      pen={{ ...PEN, strokeWidth: 1.8 }}
      parts={[
        { d: "M24 10 28 24 42 26 30 34 34 48 24 40 14 48 18 34 6 26 20 24Z" },
        { d: "M84 40l3 9 9 1-7 6 2 9-7-5-7 5 2-9-7-6 9-1Z", seed: 51 },
        { d: "M60 74v12M54 80h12M100 14v8M96 18h8", seed: 52 },
      ]}
    />
  );
}
