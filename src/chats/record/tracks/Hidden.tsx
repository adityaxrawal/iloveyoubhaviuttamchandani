import { useRef } from "react";
import type { CSSProperties } from "react";
import type { MotionValue } from "motion/react";
import { motion, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount, longDate } from "../data";
import { easeInOut } from "../shapes";
import { span, useSceneProgress } from "../useScene";
import page from "../record.module.css";
import styles from "./Hidden.module.css";

const DIGITS = Array.from({ length: 11 }, (_, i) => i % 10);

/** One wheel of the counter. Like a real odometer, it only turns over when the wheel to its right rolls past 9. */
function Wheel({ value, place }: { value: MotionValue<number>; place: number }) {
  const y = useTransform(value, (v) => {
    const at = v / 10 ** place;
    const whole = Math.floor(at);
    let turn = whole % 10;
    if (place === 0) turn += at - whole;
    else {
      const below = (v % 10 ** place) / 10 ** place;
      turn += Math.max(0, (below - 0.9) / 0.1);
    }
    return `${-turn}em`;
  });
  return (
    <span className={styles.wheel}>
      <motion.span className={styles.strip} style={{ y }}>
        {DIGITS.map((d, i) => (
          <span key={i}>{d}</span>
        ))}
      </motion.span>
    </span>
  );
}

/** A kiss floating up past the counter, faster or slower depending on its depth. */
function Drift({ p, x, depth, delay }: { p: MotionValue<number>; x: number; depth: number; delay: number }) {
  const y = useTransform(p, [delay, 1], ["105svh", `${-30 - depth * 80}svh`]);
  const rotate = useTransform(p, [0, 1], [x % 2 ? -20 : 20, x % 2 ? 25 : -25]);
  return (
    <motion.span
      className={styles.drift}
      style={{ left: `${x}%`, y, rotate, fontSize: `${1 + depth * 2.2}rem`, opacity: 0.35 + depth * 0.5 }}
      aria-hidden="true"
    >
      😘
    </motion.span>
  );
}

const DRIFTS = Array.from({ length: 16 }, (_, i) => ({
  x: (i * 37 + 11) % 96,
  depth: ((i * 53) % 10) / 10,
  delay: ((i * 29) % 50) / 100,
}));

/**
 * Track 5, the hidden one. Every kiss emoji we sent, counted up on a
 * rolling counter while kisses float past.
 */
export default function Hidden({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const p = useSceneProgress(ref);
  const total = almanac.kisses.him + almanac.kisses.her;
  const value = useTransform(p, (v) => Math.round(easeInOut(span(v, 0.1, 0.7)) * total));
  const tailOpacity = useTransform(p, [0.72, 0.84], [0, 1]);
  const tailY = useTransform(p, [0.72, 0.84], [20, 0]);
  const places = String(total).length;

  return (
    <section
      ref={ref}
      id="track-5"
      className={page.scene}
      style={{ "--length": "300vh" } as CSSProperties}
      aria-labelledby="track-5-title"
    >
      <div className={`${page.stage} ${styles.stage}`}>
        {DRIFTS.map((d, i) => (
          <Drift key={i} p={p} {...d} />
        ))}
        <div className={styles.centre}>
          <p className={page.trackLabel}>
            <span>05</span>
            <span id="track-5-title">Hidden Track</span>
          </p>
          <p className={`${page.display} ${styles.counter}`} aria-label={`${formatCount(total)} kisses`}>
            {Array.from({ length: places }, (_, i) => places - 1 - i).map((place) => (
              <span key={place} className={styles.place}>
                <Wheel value={value} place={place} />
                {place === 3 && <span className={styles.comma}>,</span>}
              </span>
            ))}
          </p>
          <p className={styles.unit}>kisses sent</p>
          <motion.p className={`${page.lede} ${styles.tail}`} style={{ opacity: tailOpacity, y: tailY }}>
            One message on {longDate(almanac.longestMessage.date)} was nothing but kisses:{" "}
            <strong>{formatCount(almanac.longestMessage.length)} characters</strong> of them.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
