import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount, longDate } from "../data";
import Chapter from "./Chapter";
import page from "../almanac.module.css";
import styles from "./Kisses.module.css";

/** Enough kisses to fill the unrolled scroll; the real message had far more. */
const KISS_TEXT = "😘".repeat(900);

export default function Kisses({ almanac }: { almanac: Almanac }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: scrollRef, offset: ["start 0.9", "end 0.4"] });
  const height = useTransform(scrollYProgress, [0, 1], ["5rem", "26rem"]);

  const figure = (
    <div ref={scrollRef} className={styles.wrap}>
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
        I sent you <strong className={page.him}>{formatCount(almanac.kisses.him)}</strong> 😘 this year. You
        sent me <strong className={page.her}>{formatCount(almanac.laughs.her)}</strong> 😂, which says
        everything about the two of us.
      </p>
      <p>
        On {longDate(almanac.longestMessage.date)} I sent you one message made of nothing but kisses. It ran
        to <strong>{formatCount(almanac.longestMessage.length)} characters</strong>, the longest thing either
        of us ever wrote.
      </p>
    </Chapter>
  );
}
