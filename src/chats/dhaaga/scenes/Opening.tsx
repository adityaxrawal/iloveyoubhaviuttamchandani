import { motion, useReducedMotion } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import TinCan from "../TinCan";
import { useNarrow } from "../useNarrow";
import page from "../dhaaga.module.css";
import styles from "./Opening.module.css";

interface Bubble {
  text: string;
  from: "her" | "him";
  begin: number;
}

/** Real words from the chat, travelling along the thread between the two cans. */
const BUBBLES: Bubble[] = [
  { text: "bebuu", from: "him", begin: 0 },
  { text: "merko bhi", from: "her", begin: 1.6 },
  { text: "acchaa", from: "him", begin: 3.1 },
  { text: "bhot miss kiya", from: "her", begin: 4.4 },
  { text: "😘😘😘", from: "him", begin: 5.9 },
  { text: "😂", from: "her", begin: 7.2 },
];
const LOOP = 10;
/** How long one message takes to cross. */
const TRAVEL = 2.4;

export default function Opening({ almanac }: { almanac: Almanac }) {
  const narrow = useNarrow();
  const reduceMotion = useReducedMotion();

  // The scene is drawn taller on a phone so the cans stay a good size.
  const W = narrow ? 420 : 1000;
  const H = narrow ? 300 : 330;
  const canW = narrow ? 92 : 132;
  const canY = narrow ? 70 : 60;
  const leftCanX = narrow ? 6 : 70;
  const rightCanX = W - canW - leftCanX;
  const knotY = canY + (74 * canW) / 100;
  const startX = leftCanX + (86 * canW) / 100;
  const endX = rightCanX + (14 * canW) / 100;
  const sag = narrow ? 110 : 120;
  const midY = knotY + sag;
  const threadPath = `M ${startX} ${knotY} Q ${W / 2} ${knotY + sag * 2} ${endX} ${knotY}`;

  return (
    <header className={styles.opening}>
      <motion.p
        className={`${page.note} ${styles.forBhavi}`}
        initial={reduceMotion ? false : { opacity: 0, rotate: -12, y: -10 }}
        animate={{ opacity: 1, rotate: -6, y: 0 }}
        transition={{ delay: 1.6, duration: 0.8 }}
      >
        Bhavi ke liye
      </motion.p>

      <h1 className={styles.title}>
        <span className={page.srOnly}>Ek dhaaga: one thread</span>
        <motion.span
          aria-hidden="true"
          className={`${page.display} ${styles.titleText}`}
          initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.1, ease: [0.2, 0.9, 0.2, 1] }}
        >
          एक धागा
        </motion.span>
      </h1>

      <motion.p
        className={`${page.note} ${styles.subtitle}`}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 1 }}
      >
        Ek saal. {formatCount(almanac.totalMessages)} messages. Sab ek hi dhaage pe.
      </motion.p>

      <div className={styles.stage} style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-hidden="true">
          <motion.path
            d={threadPath}
            className={styles.thread}
            initial={reduceMotion ? false : { pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 0.6, duration: 1.6, ease: "easeInOut" }}
          />
          <path id="opening-thread" d={threadPath} fill="none" stroke="none" />

          {!reduceMotion &&
            BUBBLES.map((b, i) => {
              const fromHer = b.from === "her";
              const width = Math.max(64, b.text.length * 11 + 26);
              const t0 = b.begin / LOOP;
              const t1 = (b.begin + TRAVEL) / LOOP;
              return (
                <g key={i} opacity="0" className={styles.bubble}>
                  <rect
                    x={-width / 2}
                    y={-34}
                    width={width}
                    height={28}
                    rx={14}
                    fill={fromHer ? "var(--rani)" : "var(--neel)"}
                  />
                  <text y={-15} textAnchor="middle" className={styles.bubbleText}>
                    {b.text}
                  </text>
                  <animateMotion
                    dur={`${LOOP}s`}
                    begin="2.4s"
                    repeatCount="indefinite"
                    keyPoints={fromHer ? "0;0;1;1" : "1;1;0;0"}
                    keyTimes={`0;${t0};${t1};1`}
                    calcMode="linear"
                  >
                    <mpath href="#opening-thread" />
                  </animateMotion>
                  <animate
                    attributeName="opacity"
                    dur={`${LOOP}s`}
                    begin="2.4s"
                    repeatCount="indefinite"
                    values="0;0;1;1;0;0"
                    keyTimes={`0;${t0};${t0 + 0.02};${t1 - 0.03};${t1};1`}
                  />
                </g>
              );
            })}

          <TinCan name="Bhavi" color="var(--rani)" threadSide="right" x={leftCanX} y={canY} width={canW} />
          <TinCan name="Aditya" color="var(--neel)" threadSide="left" x={rightCanX} y={canY} width={canW} />
        </svg>
        <span
          className={page.anchor}
          data-thread=""
          style={{ left: "50%", top: `${(midY / H) * 100}%` }}
        />
      </div>

      <motion.div
        className={styles.pull}
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.4, duration: 1 }}
      >
        kheecho
        <svg viewBox="0 0 20 46" className={styles.arrow}>
          <path d="M10 2 C 6 14, 14 24, 10 40 M4 33 L10 42 L16 33" />
        </svg>
      </motion.div>
    </header>
  );
}
