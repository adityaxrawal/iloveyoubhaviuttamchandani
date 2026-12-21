import { motion, useScroll, useSpring, useTransform } from "motion/react";
import styles from "./MoonProgress.module.css";

const R = 14;

/** A moon in the corner that waxes from new to full as you read. */
export default function MoonProgress() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 20 });
  const shadowX = useTransform(progress, [0, 1], [R + 2, R + 2 - R * 2.3]);

  return (
    <div className={styles.moon} aria-hidden="true">
      <svg viewBox={`0 0 ${R * 2 + 4} ${R * 2 + 4}`}>
        <defs>
          <mask id="moon-phase">
            <circle cx={R + 2} cy={R + 2} r={R} fill="white" />
            <motion.circle cx={shadowX} cy={R + 2} r={R} fill="black" />
          </mask>
        </defs>
        <circle cx={R + 2} cy={R + 2} r={R} className={styles.dark} />
        <circle cx={R + 2} cy={R + 2} r={R} className={styles.lit} mask="url(#moon-phase)" />
      </svg>
    </div>
  );
}
