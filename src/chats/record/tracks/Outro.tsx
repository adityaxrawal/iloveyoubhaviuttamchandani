import { useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { motion, useMotionValueEvent, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import { groovePoint } from "../groove";
import { easeInOut, heartPoint, lerpPoint } from "../shapes";
import { useCanvas } from "../useCanvas";
import { span, useSceneProgress } from "../useScene";
import page from "../record.module.css";
import styles from "./Outro.module.css";

/** How far round the heart each string reaches; small, so the middle stays open for the words. */
const CHORD_STEP = 0.13;

/**
 * The run-out groove. Every day we talked is a bead of gold on the record's
 * spiral; the record stops, the beads gather into a heart, and the heart is
 * strung with threads from bead to bead.
 */
export default function Outro({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const p = useSceneProgress(ref);
  const beads = useMemo(() => almanac.days.filter((d) => d.count > 0), [almanac.days]);
  const n = beads.length;
  const last = almanac.days.length - 1;
  const groove = useMemo(() => beads.map((d) => groovePoint(d.index / last)), [beads, last]);
  const heart = useMemo(() => beads.map((_, i) => heartPoint(i, n)), [beads, n]);
  const step = Math.round(n * CHORD_STEP);
  const max = Math.max(...beads.map((d) => d.count));

  const leadOpacity = useTransform(p, [0, 0.05, 0.3, 0.4], [0, 1, 1, 0]);
  const wordsOpacity = useTransform(p, [0.74, 0.86], [0, 1]);
  const wordsScale = useTransform(p, [0.74, 0.86], [0.92, 1]);
  const endOpacity = useTransform(p, [0.9, 0.97], [0, 1]);
  const [beating, setBeating] = useState(false);
  useMotionValueEvent(p, "change", (v) => setBeating(v > 0.86));

  const { canvasRef, redraw } = useCanvas((ctx, { width }) => {
    const v = p.get();
    // The record slows to a stop, its groove unwinds into one ring, and the ring becomes a heart.
    const spin = (1 - easeInOut(span(v, 0, 0.26))) * 1.4;
    const unwind = easeInOut(span(v, 0.18, 0.4));
    const m = easeInOut(span(v, 0.38, 0.54));
    const s = span(v, 0.54, 0.8);
    const c = width / 2;
    const scale = c * 0.92;
    const at = (i: number) => {
      const g = groove[i];
      const ring = -Math.PI / 2 + (i / n) * Math.PI * 2;
      const a = g.angle + spin + (ring - g.angle) * unwind;
      const r = g.r + (0.82 - g.r) * unwind;
      const q = lerpPoint({ x: Math.cos(a) * r, y: Math.sin(a) * r }, heart[i], m);
      return { x: c + q.x * scale, y: c + q.y * scale };
    };

    const chords = Math.floor(s * n);
    if (chords > 0) {
      ctx.lineWidth = Math.max(0.6, width / 900);
      ctx.strokeStyle = "rgba(255, 228, 220, 0.55)";
      ctx.beginPath();
      for (let i = 0; i < chords; i++) {
        const a = at(i);
        const b = at((i + step) % n);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();
    }

    const r = Math.max(1.6, width / 260);
    for (let i = 0; i < n; i++) {
      const q = at(i);
      const glow = Math.sqrt(beads[i].count / max);
      ctx.fillStyle = `rgba(241, 207, 142, ${0.45 + glow * 0.55})`;
      ctx.beginPath();
      ctx.arc(q.x, q.y, r * (0.7 + glow * 0.6), 0, Math.PI * 2);
      ctx.fill();
    }
  });
  useMotionValueEvent(p, "change", redraw);

  return (
    <footer
      ref={ref}
      id="outro"
      className={page.scene}
      style={{ "--length": "400vh" } as CSSProperties}
      aria-labelledby="outro-title"
    >
      <div className={`${page.stage} ${styles.stage}`}>
        <motion.p className={`${page.display} ${styles.lead}`} style={{ opacity: leadOpacity }}>
          Every bead is a day we talked.
        </motion.p>
        <div className={`${styles.heart} ${beating ? styles.beating : ""}`}>
          <canvas
            ref={canvasRef}
            className={styles.canvas}
            role="img"
            aria-label={`${n} gold beads, one for every day we talked, gathered and strung into a heart.`}
          />
          <motion.div className={styles.words} style={{ opacity: wordsOpacity, scale: wordsScale }}>
            <h2 id="outro-title" className={`${page.display} ${page.foil} ${styles.love}`}>
              I love you
            </h2>
            <p className={styles.times}>
              said {formatCount(almanac.loveYou)} times this year.
              <br />
              Here&rsquo;s one more.
            </p>
            <p className={`${page.display} ${styles.name}`}>Aditya</p>
          </motion.div>
        </div>
        <motion.p className={styles.end} style={{ opacity: endOpacity }}>
          End of side A &middot; Side B, next year
        </motion.p>
      </div>
    </footer>
  );
}
