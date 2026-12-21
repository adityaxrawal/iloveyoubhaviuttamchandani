import { useMemo, useRef } from "react";
import type { MotionValue } from "motion/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import page from "../dhaaga.module.css";
import styles from "./Clock.module.css";

const SIZE = 500;
const C = SIZE / 2;
const R = 205;
const MAX_WRAPS = 18;

function pin(hour: number, radius = R) {
  const angle = (hour / 24) * Math.PI * 2 - Math.PI / 2;
  return { x: C + Math.cos(angle) * radius, y: C + Math.sin(angle) * radius, angle };
}

/** One hour's worth of thread: more wraps around its pin for more messages. */
function HourThreads({
  hour,
  wraps,
  progress,
  peak,
}: {
  hour: number;
  wraps: number;
  progress: MotionValue<number>;
  peak: boolean;
}) {
  const d = useMemo(() => {
    const p = pin(hour);
    let path = "";
    for (let k = 0; k < wraps; k++) {
      // Each wrap lands a hair to the side, the way real thread stacks up.
      const spread = (k - wraps / 2) * 0.9;
      const ex = p.x + Math.cos(p.angle + Math.PI / 2) * spread;
      const ey = p.y + Math.sin(p.angle + Math.PI / 2) * spread;
      const sx = C + Math.cos(p.angle + Math.PI / 2) * spread * 0.15;
      const sy = C + Math.sin(p.angle + Math.PI / 2) * spread * 0.15;
      path += `M ${sx.toFixed(1)} ${sy.toFixed(1)} L ${ex.toFixed(1)} ${ey.toFixed(1)} `;
    }
    return path;
  }, [hour, wraps]);
  // Hours are strung one after another, from midnight round to 11 PM.
  const length = useTransform(progress, [hour / 26, (hour + 2.5) / 26], [0, 1]);
  return (
    <motion.path d={d} className={peak ? styles.peakThread : styles.thread} style={{ pathLength: length }} />
  );
}

export default function Clock({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, [0.05, 0.75], [0, 1], { clamp: true });
  const full = useTransform(scrollYProgress, () => 1);
  const peakGlow = useTransform(progress, [0.85, 1], [0, 1]);
  // Last of all, the thread is taken once round the outside, pin to pin.
  const ring = useTransform(progress, [0.9, 1], [0, 1]);
  const ringPath =
    Array.from({ length: 25 }, (_, h) => {
      const p = pin(h % 24);
      return `${h === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }).join(" ");

  const totals = almanac.hours.map((h) => h.him + h.her);
  const max = Math.max(...totals);
  const peak = almanac.peakHour;
  const peakPin = pin(peak, R + 34);
  const peakHour = almanac.hours[peak];

  return (
    <section ref={ref} className={reduceMotion ? styles.sceneStatic : styles.scene} aria-labelledby="clock-title">
      <span className={page.anchor} data-thread="" style={{ left: "3%", top: "2%" }} />
      <div className={styles.stage}>
        <div className={styles.words}>
          <h2 id="clock-title" className={`${page.display} ${styles.big}`}>
            11 PM
          </h2>
          <p className={page.note}>
            Har raat. Jab baaki duniya so jaati thi, hum shuru hote the.
          </p>
          <p className={`${page.note} ${styles.small}`}>
            Us ek ghante mein tumne <strong className={page.her}>{formatCount(peakHour.her)}</strong> messages bheje,
            maine <strong className={page.him}>{formatCount(peakHour.him)}</strong>.
          </p>
        </div>

        <figure className={styles.figure}>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className={styles.svg}
            role="img"
            aria-label={`String art of our 24 hours. Each pin is an hour, and the thread is wound more times where we texted more. The most is at ${peak === 23 ? "11 PM" : `${peak}:00`}.`}
          >
            {totals.map((t, h) => (
              <HourThreads
                key={h}
                hour={h}
                wraps={Math.max(1, Math.round((t / max) * MAX_WRAPS))}
                progress={reduceMotion ? full : progress}
                peak={h === peak}
              />
            ))}
            <motion.path d={ringPath} className={styles.ring} style={{ pathLength: reduceMotion ? 1 : ring }} />
            {totals.map((_, h) => {
              const p = pin(h);
              return <circle key={h} cx={p.x} cy={p.y} r={h % 6 === 0 ? 6 : 4.5} className={styles.pin} />;
            })}
            <circle cx={C} cy={C} r={9} className={styles.pin} />
            {[0, 6, 12, 18].map((h) => {
              const p = pin(h, R + 30);
              return (
                <text key={h} x={p.x} y={p.y + 6} className={styles.hourLabel} textAnchor="middle">
                  {h === 0 ? "12 AM" : h === 6 ? "6 AM" : h === 12 ? "12 PM" : "6 PM"}
                </text>
              );
            })}
            <motion.g style={{ opacity: reduceMotion ? 1 : peakGlow }}>
              <circle cx={pin(peak).x} cy={pin(peak).y} r={14} className={styles.peakRing} />
              <text x={peakPin.x - 6} y={peakPin.y - 4} className={styles.peakLabel} textAnchor="end">
                yahan
              </text>
            </motion.g>
          </svg>
          <figcaption className={`${page.note} ${styles.caption}`}>
            Raat 10 se 2 ke beech: humari {Math.round(almanac.lateShare * 100)}% baatein.
          </figcaption>
        </figure>
      </div>
      <span className={page.anchor} data-thread="" style={{ left: "3%", top: "98%" }} />
    </section>
  );
}
