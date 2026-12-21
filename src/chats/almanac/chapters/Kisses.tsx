import { useRef } from "react";
import type { CSSProperties } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount, longDate } from "../data";
import Chapter from "./Chapter";
import { Count } from "../motion";
import page from "../almanac.module.css";
import styles from "./Kisses.module.css";

/** Enough kisses to fill the unrolled scroll; the real message had far more. */
const KISS_TEXT = "😘".repeat(900);

/** Kisses that float up past the scroll, each with its own path and pace. */
const FLOATERS = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => {
    const v = Math.sin((i + 1) * 91.7 + n * 13.3) * 43758.5453;
    return v - Math.floor(v);
  };
  return {
    left: `${4 + r(1) * 92}%`,
    delay: `${r(2) * 7}s`,
    duration: `${6 + r(3) * 5}s`,
    size: `${0.9 + r(4) * 1.3}rem`,
    sway: `${(r(5) - 0.5) * 6}rem`,
  };
});

export default function Kisses({ almanac }: { almanac: Almanac }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scrollRef, offset: ["start 0.9", "end 0.4"] });
  const height = useTransform(scrollYProgress, [0, 1], ["5rem", "26rem"]);
  const inView = useInView(scrollRef, { amount: 0.2 });

  const figure = (
    <div ref={scrollRef} className={styles.wrap}>
      {!reduceMotion && (
        <div className={`${styles.floaters} ${inView ? styles.floating : ""}`} aria-hidden="true">
          {FLOATERS.map((f, i) => (
            <span
              key={i}
              style={
                {
                  left: f.left,
                  fontSize: f.size,
                  animationDelay: f.delay,
                  animationDuration: f.duration,
                  "--sway": f.sway,
                } as CSSProperties
              }
            >
              😘
            </span>
          ))}
        </div>
      )}
      <div className={styles.rod} aria-hidden="true" />
      <motion.div
        className={styles.paper}
        style={{ height: reduceMotion ? "26rem" : height }}
        role="img"
        aria-label={`The message from ${longDate(almanac.longestMessage.date)}: ${formatCount(
          almanac.longestMessage.length,
        )} characters of kisses.`}
      >
        <p className={styles.date}>{longDate(almanac.longestMessage.date)}</p>
        <p className={styles.kisses} aria-hidden="true">
          {KISS_TEXT}
        </p>
      </motion.div>
      <div className={styles.rod} aria-hidden="true" />
    </div>
  );

  return (
    <Chapter id="kisses" numeral="V" title="Ninety-eight thousand kisses" figure={figure}>
      <p>
        I sent you <strong className={page.him}><Count value={almanac.kisses.him} /></strong> 😘 this year. You
        sent me <strong className={page.her}><Count value={almanac.laughs.her} /></strong> 😂, which says
        everything about the two of us.
      </p>
      <p>
        On {longDate(almanac.longestMessage.date)} I sent you one message made of nothing but kisses. It ran
        to <strong><Count value={almanac.longestMessage.length} /> characters</strong>, the longest thing either
        of us ever wrote.
      </p>
    </Chapter>
  );
}
