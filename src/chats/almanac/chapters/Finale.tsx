import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import StarField from "../StarField";
import styles from "./Finale.module.css";

/**
 * The same stars as the opening sky. As you scroll, the year leaves its
 * spiral and gathers into a heart.
 */
export default function Finale({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const morph = useTransform(scrollYProgress, [0.05, 0.65], [0, 1], { clamp: true });
  const fixedMorph = useTransform(scrollYProgress, () => 1);
  const noteOpacity = useTransform(scrollYProgress, [0.68, 0.85], [0, 1]);
  const leadOpacity = useTransform(scrollYProgress, [0, 0.1, 0.55, 0.65], [0, 1, 1, 0]);
  const glowOpacity = useTransform(scrollYProgress, [0.55, 0.8], [0, 1]);
  const noteY = useTransform(scrollYProgress, [0.68, 0.85], [24, 0]);
  const noteBlur = useTransform(scrollYProgress, [0.68, 0.85], ["blur(8px)", "blur(0px)"]);
  // Once the heart has formed it starts to beat.
  const [formed, setFormed] = useState(false);
  useMotionValueEvent(morph, "change", (v) => setFormed(v > 0.995));

  return (
    <section ref={ref} className={reduceMotion ? styles.finaleStatic : styles.finale} aria-labelledby="finale-title">
      <div className={styles.stage}>
        <div className={`${styles.heart} ${formed || reduceMotion ? styles.beating : ""}`}>
          <motion.div
            className={styles.glow}
            style={reduceMotion ? { opacity: 1 } : { opacity: glowOpacity }}
            aria-hidden="true"
          />
          <div className={styles.sky}>
            <StarField
              days={almanac.days}
              morph={reduceMotion ? fixedMorph : morph}
              label={`The ${almanac.chatDays} stars of our year, gathered into a heart.`}
            />
          </div>

          <motion.div
            className={styles.note}
            style={reduceMotion ? undefined : { opacity: noteOpacity, y: noteY, filter: noteBlur }}
          >
            <h2 className={styles.title} id="finale-title">
              We said “I love you” {formatCount(almanac.loveYou)} times this year.
            </h2>
            <p className={styles.oneMore}>Here's one more.</p>
            <p className={styles.signature}>I love you, Bhavi.</p>
            <p className={styles.from}>Aditya</p>
          </motion.div>
        </div>

        <motion.p className={styles.lead} style={reduceMotion ? { opacity: 0 } : { opacity: leadOpacity }}>
          Every day we talked, all at once.
        </motion.p>
      </div>
    </section>
  );
}
