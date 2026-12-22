import { useRef } from "react";
import type { CSSProperties } from "react";
import { motion, useAnimationFrame, useMotionValueEvent, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { hourLabel } from "../data";
import { usePlayer } from "../playerContext";
import { useCanvas } from "../useCanvas";
import { span, useSceneProgress } from "../useScene";
import page from "../record.module.css";
import styles from "./Equaliser.module.css";

const SEGMENTS = 15;
const HER = [238, 159, 172];
const HIM = [241, 207, 142];

/**
 * Track 1. Our day as a round graphic equaliser, midnight at the top: one
 * pair of bars for every hour, hers in rose and mine in gold. They light up
 * as you scroll, and once the record is playing they move with the song.
 */
export default function Equaliser({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const player = usePlayer();
  const p = useSceneProgress(ref);
  const textY = useTransform(p, [0, 0.25], [40, 0]);
  const textOpacity = useTransform(p, [0.02, 0.2], [0, 1]);
  const max = Math.max(...almanac.hours.flatMap((h) => [h.him, h.her]));

  const { canvasRef, redraw } = useCanvas((ctx, { width }) => {
    const c = width / 2;
    const R = width / 2 - 42;
    const r0 = R * 0.34;
    const reveal = span(p.get(), 0.06, 0.62) * 24;
    const levels = player.levels();
    const segLen = (R - r0) / SEGMENTS;

    for (const h of almanac.hours) {
      const lit = Math.min(1, Math.max(0, reveal - h.hour));
      const centre = ((h.hour + 0.5) / 24) * Math.PI * 2 - Math.PI / 2;
      [
        { v: h.her / max, rgb: HER, offset: -0.075, bin: h.hour % 16 },
        { v: h.him / max, rgb: HIM, offset: 0.075, bin: (h.hour % 16) + 8 },
      ].forEach(({ v, rgb, offset, bin }) => {
        const a = centre + offset * (Math.PI / 12) * 2.2;
        const wobble = levels ? (levels[bin] / 255) * 4 - 1.2 : 0;
        const on = Math.round(Math.min(SEGMENTS, v * SEGMENTS * lit + (lit > 0.9 ? wobble : 0)));
        const half = (Math.PI / 24) * 0.42;
        for (let s = 0; s < SEGMENTS; s++) {
          const ra = r0 + s * segLen + 1.2;
          const rb = r0 + (s + 1) * segLen - 1.2;
          const isOn = s < on;
          const top = isOn && s === on - 1;
          ctx.fillStyle = isOn
            ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${top ? 1 : 0.55 + (s / SEGMENTS) * 0.4})`
            : "rgba(243, 230, 211, 0.045)";
          ctx.shadowColor = top ? `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.9)` : "transparent";
          ctx.shadowBlur = top ? 10 : 0;
          ctx.beginPath();
          ctx.arc(c, c, rb, a - half, a + half);
          ctx.arc(c, c, ra, a + half, a - half, true);
          ctx.closePath();
          ctx.fill();
        }
      });
    }
    ctx.shadowBlur = 0;

    // Hour marks round the outside.
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const hour of [6, 12, 18, almanac.peakHour]) {
      const a = ((hour + (hour === almanac.peakHour ? 0.5 : 0)) / 24) * Math.PI * 2 - Math.PI / 2;
      const peak = hour === almanac.peakHour;
      ctx.font = `${peak ? 700 : 600} ${peak ? 13 : 11}px Syne, system-ui, sans-serif`;
      ctx.fillStyle = peak ? "#f1cf8e" : "rgba(243, 230, 211, 0.5)";
      // Labels on the sides sit flush with the edge so they never clip.
      const side = Math.abs(Math.cos(a)) > 0.9;
      ctx.textAlign = side ? (Math.cos(a) > 0 ? "right" : "left") : "center";
      const x = side ? (Math.cos(a) > 0 ? width : 0) : c + Math.cos(a) * (R + 15);
      ctx.fillText(hourLabel(hour), x, c + Math.sin(a) * (R + 15));
    }
  });

  useMotionValueEvent(p, "change", redraw);
  useAnimationFrame(() => {
    if (player.playing) redraw();
  });

  return (
    <section
      ref={ref}
      id="track-1"
      className={page.scene}
      style={{ "--length": "260vh" } as CSSProperties}
      aria-labelledby="track-1-title"
    >
      <div className={`${page.stage} ${styles.stage}`}>
        <motion.div className={styles.text} style={{ y: textY, opacity: textOpacity }}>
          <p className={page.trackLabel}>
            <span>01</span>
            <span>After Eleven</span>
          </p>
          <h2 id="track-1-title" className={`${page.display} ${page.foil} ${styles.big}`}>
            {hourLabel(almanac.peakHour)}
          </h2>
          <p className={page.lede}>
            <strong>{Math.round(almanac.lateShare * 100)}%</strong> of everything we said, we said between 10&nbsp;PM and 2&nbsp;AM.
          </p>
          <p className={styles.key}>
            <span className={page.her}>&#9632; Bhavi</span>
            <span className={page.him}>&#9632; Aditya</span>
          </p>
        </motion.div>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          role="img"
          aria-label={`Messages by hour of the day. We both texted most at ${hourLabel(almanac.peakHour)}.`}
        />
      </div>
    </section>
  );
}
