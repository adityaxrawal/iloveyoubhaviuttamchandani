import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import TinCan from "../TinCan";
import { useNarrow } from "../useNarrow";
import page from "../dhaaga.module.css";
import styles from "./TugOfWar.module.css";

/**
 * Who started the day: a tug of war. The heart tied to the thread ends up
 * closer to whoever texted first more often.
 */
export default function TugOfWar({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const narrow = useNarrow();
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "center 0.5"] });

  const W = narrow ? 440 : 1000;
  const H = narrow ? 300 : 320;
  const canW = narrow ? 100 : 140;
  const canY = narrow ? 60 : 40;
  const leftX = narrow ? 4 : 40;
  const rightX = W - canW - leftX;
  const ropeY = canY + (74 * canW) / 100;
  const startX = leftX + (86 * canW) / 100;
  const endX = rightX + (14 * canW) / 100;

  const { her, him } = almanac.firstToText;
  // Where the heart settles: her share of the pull draws it to her side.
  const settle = him / (her + him);
  const t = useTransform(scrollYProgress, [0, 1], [0.5, settle], { clamp: true });
  const heartX = useTransform(t, (v) => startX + (endX - startX) * v);
  const herLean = useTransform(scrollYProgress, [0, 1], [0, -9]);
  const himLean = useTransform(scrollYProgress, [0, 1], [0, 5]);
  const finalHeartX = startX + (endX - startX) * settle;

  return (
    <section ref={ref} className={styles.scene} aria-labelledby="tug-title">
      <h2 id="tug-title" className={`${page.display} ${styles.question}`}>
        Din ki pehli baat kaun karta tha?
      </h2>

      <div className={styles.stage} style={{ aspectRatio: `${W} / ${H}` }}>
        {/* The page's one thread is the rope: it is tied to both cans. */}
        {[0, 1 / 3, 2 / 3, 1].map((t) => (
          <span
            key={t}
            className={page.anchor}
            data-thread=""
            style={{ left: `${((startX + (endX - startX) * t) / W) * 100}%`, top: `${(ropeY / H) * 100}%` }}
          />
        ))}
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} role="img" aria-label={`A tug of war. You texted first on ${her} days and I did on ${him}, so the heart sits on your side.`}>
          {/* The middle line on the ground. */}
          <path d={`M ${W / 2} ${ropeY - 50} V ${ropeY + 70}`} className={styles.midline} />
          <text x={W / 2} y={ropeY + 92} textAnchor="middle" className={styles.midLabel}>
            beech
          </text>

          <motion.g style={{ x: reduceMotion ? finalHeartX : heartX }}>
            <path
              d="M 0 10 C -14 -2, -12 -16, 0 -8 C 12 -16, 14 -2, 0 10 Z"
              transform={`translate(0 ${ropeY - 2}) scale(1.6)`}
              className={styles.heart}
            />
          </motion.g>

          <motion.g
            style={{ rotate: reduceMotion ? -9 : herLean, originX: 0.5, originY: 1 }}
          >
            <TinCan name="Bhavi" color="var(--rani)" threadSide="right" x={leftX} y={canY} width={canW} />
          </motion.g>
          <motion.g
            style={{ rotate: reduceMotion ? 5 : himLean, originX: 0.5, originY: 1 }}
          >
            <TinCan name="Aditya" color="var(--neel)" threadSide="left" x={rightX} y={canY} width={canW} />
          </motion.g>
        </svg>
      </div>

      <div className={styles.scores}>
        <p>
          <span className={`${page.display} ${styles.score} ${page.her}`}>{her}</span>
          <span className={page.note}>din tum pehle</span>
        </p>
        <p>
          <span className={`${page.display} ${styles.score} ${page.him}`}>{him}</span>
          <span className={page.note}>din main</span>
        </p>
      </div>
    </section>
  );
}
