import { useEffect, useRef, useState, type CSSProperties } from "react";
import { heartPath } from "../anniversary/lib/rough";
import { tornPolygon } from "../anniversary/lib/torn";
import { Ink } from "./ink";
import { PEN } from "./pens";
import m from "./moments.module.css";

/*
 * The pieces that answer the letter. Each one waits on the page, faint or
 * still, until the letter is written up to the line it belongs to:
 *
 *   "felt like a dream"            gold sparkles drift over the page
 *   "the stars couldn't compare"   the night-sky scrap lights a heart of stars
 *   "true love does exist"         a rubber stamp certifies it
 *   "past of the past lives"       a glow runs along the red string of fate
 *   "laugh feels like home"        the little house is inked in and lit
 *   "a gift … unwrapping"          the gift box pops open
 *   the last word                  a wax seal closes the letter
 */

/** Seeded scatter so every visit lays things out the same way. */
function scatter(n: number, seed: number) {
  let x = seed;
  const rand = () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
  return Array.from({ length: n }, () => [rand(), rand(), rand()] as const);
}

/* ------------------------------------------------------------------ */
/* The sealed envelope you open first                                  */
/* ------------------------------------------------------------------ */

export function IntroEnvelope({ onOpen }: { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const onOpenRef = useRef(onOpen);
  useEffect(() => {
    onOpenRef.current = onOpen;
  }, [onOpen]);
  // Let the seal break and the flap open before the page takes over.
  useEffect(() => {
    if (!opening) return;
    const t = window.setTimeout(() => onOpenRef.current(), 1650);
    return () => window.clearTimeout(t);
  }, [opening]);
  const open = () => setOpening(true);
  return (
    <div className={m.intro} data-opening={opening ? "true" : undefined}>
      <p className={m.introOver}>a letter, for you</p>
      <button type="button" className={m.introEnv} onClick={open} aria-label="Break the seal and open the letter">
        <span className={m.envBody} />
        <span className={m.envPaper}>
          <span />
          <span />
          <span />
        </span>
        <span className={m.envSides} />
        <span className={m.envBottom} />
        <span className={m.envFlap} />
        <span className={m.envTo}>for my Bhavi</span>
        <span className={m.seal}>
          <WaxSealArt id="intro" />
          <span className={`${m.sealHalf} ${m.sealLeft}`}>
            <WaxSealArt id="intro-l" />
          </span>
          <span className={`${m.sealHalf} ${m.sealRight}`}>
            <WaxSealArt id="intro-r" />
          </span>
        </span>
      </button>
      <p className={m.introHint}>tap the seal to open ♡</p>
      <HeartBurst active={opening} count={22} className={m.introBurst} spread={0.32} />
    </div>
  );
}

/** A wax seal, AB1223, pressed with our initials. */
export function WaxSealArt({ id }: { id: string }) {
  const blob =
    "M50 4C62 3 70 9 79 13 88 18 95 28 96 40 98 51 95 60 92 70 87 80 79 88 68 93 58 97 46 98 35 94 24 90 13 84 8 72 3 61 2 50 5 39 9 26 17 16 28 9 35 5 43 4 50 4Z";
  return (
    <svg viewBox="0 0 100 100" className={m.waxArt} aria-hidden="true">
      <defs>
        <radialGradient id={`wax-${id}`} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#d8344b" />
          <stop offset="0.55" stopColor="#ab1223" />
          <stop offset="1" stopColor="#6e0b18" />
        </radialGradient>
      </defs>
      <path d={blob} fill={`url(#wax-${id})`} />
      <circle cx="50" cy="51" r="31" fill="none" stroke="#7a0d1b" strokeWidth="3" opacity="0.7" />
      <circle cx="50" cy="51" r="31" fill="none" stroke="#ef8796" strokeWidth="1" opacity="0.45" transform="translate(-1 -1)" />
      <text x="50" y="60" textAnchor="middle" className={m.waxText}>
        A♥B
      </text>
      <ellipse cx="34" cy="26" rx="12" ry="6" fill="#fff" opacity="0.22" transform="rotate(-30 34 26)" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Red string of fate, threaded under everything                       */
/* ------------------------------------------------------------------ */

const STRING_PATH =
  "M30 500C110 548 220 474 330 506S470 566 560 520C700 470 900 566 1052 470S1240 424 1290 560S1450 650 1572 600";

export function RedString({ pulse }: { pulse: number }) {
  return (
    <div className={m.stringLayer} aria-hidden="true">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="none" className={m.stringSvg}>
        <path d={STRING_PATH} pathLength={1} className={m.stringShadow} />
        <path d={STRING_PATH} pathLength={1} className={m.string} />
        {pulse > 0 && <path key={pulse} d={STRING_PATH} pathLength={1} className={m.stringGlow} />}
        <circle cx="30" cy="500" r="7" className={m.pin} />
        <circle cx="1572" cy="600" r="7" className={m.pin} />
      </svg>
      <div className={m.stringTag}>
        <span>red string of fate</span>
        <small>tied to you since past lives</small>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Night sky scrap: a heart of stars                                   */
/* ------------------------------------------------------------------ */

const HEART_STARS = Array.from({ length: 14 }, (_, i) => {
  const t = (i / 14) * Math.PI * 2;
  const x = 16 * Math.sin(t) ** 3;
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [100 + x * 3.6, 70 - y * 3.6] as const;
});
const SKY_DUST = scatter(26, 7).map(([a, b, c]) => [a * 200, b * 150, 0.4 + c * 1.1] as const);

export function NightSky({ lit }: { lit: boolean }) {
  const lines = HEART_STARS.map(([x, y], i) => {
    const [nx, ny] = HEART_STARS[(i + 1) % HEART_STARS.length];
    return `M${x.toFixed(1)} ${y.toFixed(1)}L${nx.toFixed(1)} ${ny.toFixed(1)}`;
  });
  return (
    <div className={m.sky} data-lit={lit ? "true" : undefined} style={{ clipPath: tornPolygon(17, 22, 1.6) }}>
      <svg viewBox="0 0 200 150" aria-hidden="true">
        {SKY_DUST.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} className={m.dust} style={{ "--d": `${(i % 7) * 0.5}s` } as CSSProperties} />
        ))}
        {lines.map((d, i) => (
          <path key={d} d={d} pathLength={1} className={m.skyLine} style={{ "--i": i } as CSSProperties} />
        ))}
        {HEART_STARS.map(([x, y], i) => (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <path d="M0-4.5L1.1-1.1 4.5 0 1.1 1.1 0 4.5-1.1 1.1-4.5 0-1.1-1.1Z" className={m.star} style={{ "--i": i } as CSSProperties} />
          </g>
        ))}
      </svg>
      <p>written in the stars</p>
    </div>
  );
}

export function ShootingStar({ active }: { active: boolean }) {
  if (!active) return null;
  return <span className={m.shootingStar} aria-hidden="true" />;
}

/* ------------------------------------------------------------------ */
/* Pencil sketches that get inked when their line is written           */
/* ------------------------------------------------------------------ */

function Sketched({
  id,
  box,
  parts,
  inked,
}: {
  id: string;
  box: string;
  parts: Parameters<typeof Ink>[0]["parts"];
  inked: boolean;
}) {
  return (
    <>
      <Ink id={`${id}-pencil`} box={box} parts={parts} className={m.pencil} pen={{ ...PEN, wobble: 1.6, strokeWidth: 1.4, seed: 41 }} />
      {inked && (
        <Ink id={`${id}-ink`} box={box} parts={parts} className={m.inked} draw pen={{ ...PEN, wobble: 1.4, strokeWidth: 2.6 }} />
      )}
    </>
  );
}

const HOUSE_PARTS = [
  { d: "M28 66 80 24 132 66" },
  { rect: [38, 62, 84, 64] as [number, number, number, number] },
  { d: "M104 44 104 26 116 26 116 54" },
  { rect: [70, 92, 22, 34] as [number, number, number, number] },
  { d: "M8 128C40 124 120 130 152 126" },
];

export function HouseDoodle({ lit }: { lit: boolean }) {
  return (
    <div className={m.house} data-lit={lit ? "true" : undefined}>
      <svg viewBox="0 0 160 140" className={m.houseGlow} aria-hidden="true">
        <path d={heartPath(56, 82, 18, 16)} className={m.windowHeart} />
        <path d={heartPath(106, 82, 18, 16)} className={m.windowHeart} />
      </svg>
      <Sketched id="house" box="0 0 160 140" parts={HOUSE_PARTS} inked={lit} />
      <span className={m.smoke} aria-hidden="true">
        <i>♥</i>
        <i>♥</i>
        <i>♥</i>
      </span>
      <p>your laugh</p>
    </div>
  );
}

const GIFT_BOX = [
  { rect: [22, 68, 96, 62] as [number, number, number, number] },
  { d: "M70 68 70 130" },
];
const GIFT_LID = [
  { rect: [14, 52, 112, 18] as [number, number, number, number] },
  { d: "M70 52 70 70" },
  { d: "M70 50C52 26 34 40 50 50 58 54 66 52 70 50" },
  { d: "M70 50C88 26 106 40 90 50 82 54 74 52 70 50" },
];

export function GiftBox({ open }: { open: boolean }) {
  return (
    <div className={m.gift} data-open={open ? "true" : undefined}>
      <div className={m.giftLid}>
        <Sketched id="gift-lid" box="0 0 140 140" parts={GIFT_LID} inked={open} />
      </div>
      <Sketched id="gift-box" box="0 0 140 140" parts={GIFT_BOX} inked={open} />
      <HeartBurst active={open} count={9} className={m.giftBurst} />
      <p>still unwrapping</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Stamp, sparkles, seal and hearts                                    */
/* ------------------------------------------------------------------ */

export function TrueLoveStamp({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className={m.stamp} aria-label="Certified: true love exists">
      <span className={m.stampTop}>certified</span>
      <span className={m.stampMain}>true love</span>
      <span className={m.stampBottom}>♥ exists ♥</span>
    </div>
  );
}

const SPARKS = scatter(26, 31);

export function DreamSparkles({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className={m.sparkles} aria-hidden="true">
      {SPARKS.map(([x, y, k], i) => (
        <span
          key={i}
          style={
            {
              left: `${6 + x * 88}%`,
              top: `${8 + y * 82}%`,
              "--d": `${k * 1.4}s`,
              "--s": 0.6 + k * 1.1,
            } as CSSProperties
          }
        >
          ✦
        </span>
      ))}
    </div>
  );
}

const BURST = scatter(40, 53);

export function HeartBurst({
  active,
  count,
  className,
  spread = 1,
}: {
  active: boolean;
  count: number;
  className?: string;
  /** Scales how far and how big, in cqw of the nearest container. */
  spread?: number;
}) {
  if (!active) return null;
  return (
    <div className={`${m.burst} ${className ?? ""}`} aria-hidden="true">
      {BURST.slice(0, count).map(([a, b, c], i) => {
        const angle = (i / count) * Math.PI * 2 + a * 0.6;
        const dist = (40 + b * 70) * spread;
        return (
          <span
            key={i}
            style={
              {
                "--dx": `${Math.cos(angle) * dist}cqw`,
                "--dy": `${Math.sin(angle) * dist * 0.8 - 8}cqw`,
                "--r": `${(c - 0.5) * 120}deg`,
                "--d": `${c * 0.18}s`,
                color: i % 3 === 0 ? "#f3a7b5" : i % 3 === 1 ? "#ab1223" : "#d23a55",
                fontSize: `${(8 + c * 9) * spread}cqw`,
              } as CSSProperties
            }
          >
            ♥
          </span>
        );
      })}
    </div>
  );
}

export function LetterSeal({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <div className={m.letterSeal} aria-label="Sealed with love">
      <WaxSealArt id="letter" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A trail of tiny hearts behind the mouse                             */
/* ------------------------------------------------------------------ */

export function CursorTrail() {
  const layer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = layer.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const now = performance.now();
      if (now - last < 55 || el.childElementCount > 24) return;
      last = now;
      const h = document.createElement("span");
      h.textContent = "♥";
      h.style.left = `${e.clientX}px`;
      h.style.top = `${e.clientY}px`;
      h.style.setProperty("--r", `${Math.round(Math.random() * 50 - 25)}deg`);
      h.addEventListener("animationend", () => h.remove());
      el.appendChild(h);
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return <div ref={layer} className={m.trail} aria-hidden="true" />;
}
