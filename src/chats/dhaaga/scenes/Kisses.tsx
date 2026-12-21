import { useRef } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount, longDate } from "../data";
import page from "../dhaaga.module.css";
import styles from "./Kisses.module.css";

const KISS_ROW = "😘 ".repeat(60);
const LAUGH_ROW = "😂 ".repeat(60);

/**
 * Two ribbons of cloth slide past each other as you scroll: mine printed with
 * kisses, hers with laughing faces. The count keeps up with the ribbon.
 */
export default function Kisses({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const kissX = useTransform(scrollYProgress, [0, 1], ["0%", "-45%"]);
  const laughX = useTransform(scrollYProgress, [0, 1], ["-45%", "0%"]);
  const count = useTransform(scrollYProgress, [0.05, 0.7], [0, almanac.kisses.him], { clamp: true });

  useMotionValueEvent(count, "change", (v) => {
    if (countRef.current) countRef.current.textContent = formatCount(Math.round(v));
  });

  return (
    <section ref={ref} className={reduceMotion ? styles.sceneStatic : styles.scene} aria-labelledby="kiss-title">
      <span className={page.anchor} data-thread="" style={{ left: "95%", top: "1%" }} />
      <div className={styles.stage}>
        <h2 id="kiss-title" className={styles.heading}>
          <span ref={countRef} className={`${page.display} ${styles.count}`}>
            {formatCount(almanac.kisses.him)}
          </span>
          <span className={styles.what}>😘 maine tumhe bheje</span>
        </h2>

        <div className={styles.ribbons} aria-hidden="true">
          <motion.div className={`${styles.ribbon} ${styles.red}`} style={{ x: reduceMotion ? 0 : kissX }}>
            {KISS_ROW}
          </motion.div>
          <motion.div className={`${styles.ribbon} ${styles.chalk}`} style={{ x: reduceMotion ? 0 : laughX }}>
            {LAUGH_ROW}
          </motion.div>
        </div>

        <p className={`${page.note} ${styles.laughs}`}>
          Aur tumne mujhe <strong>{formatCount(almanac.laughs.her)}</strong> 😂 bheje. Haan, yahi hum hain.
        </p>
        <p className={`${page.note} ${styles.longest}`}>
          {longDate(almanac.longestMessage.date)} ko maine ek message bheja: {formatCount(almanac.longestMessage.length)} akshar,
          sirf 😘.
        </p>
      </div>
      <span className={page.anchor} data-thread="" style={{ left: "5%", top: "99%" }} />
    </section>
  );
}
