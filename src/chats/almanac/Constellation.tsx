import { motion, useReducedMotion } from "motion/react";
import styles from "./Constellation.module.css";

const STARS = [
  { x: 10, y: 30 },
  { x: 46, y: 12 },
  { x: 80, y: 26 },
  { x: 114, y: 8 },
  { x: 150, y: 22 },
];
const PATH = STARS.map((s, i) => `${i ? "L" : "M"} ${s.x} ${s.y}`).join(" ");

/** A small constellation that draws itself between two chapters. */
export default function Constellation() {
  const reduceMotion = useReducedMotion();
  const viewport = { once: true, amount: 1 };
  return (
    <div className={styles.divider} aria-hidden="true">
      <svg viewBox="0 0 160 40" className={styles.svg}>
        <motion.path
          d={PATH}
          className={styles.line}
          initial={reduceMotion ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={viewport}
          transition={{ duration: 2.2, ease: "easeInOut" }}
        />
        {STARS.map((s, i) => (
          <motion.circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={i === 2 ? 2.6 : 1.8}
            className={i === 2 ? styles.bright : styles.star}
            initial={reduceMotion ? false : { opacity: 0, scale: 0 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={viewport}
            transition={{ duration: 0.6, delay: 0.25 + i * 0.4 }}
          />
        ))}
      </svg>
    </div>
  );
}
