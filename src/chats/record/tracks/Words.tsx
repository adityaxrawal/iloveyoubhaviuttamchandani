import { useRef } from "react";
import type { CSSProperties } from "react";
import type { MotionValue } from "motion/react";
import { motion, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import { useNarrow } from "../useNarrow";
import { span, useSceneProgress } from "../useScene";
import page from "../record.module.css";
import styles from "./Words.module.css";

interface Lyric {
  word: string;
  who: "him" | "her";
  means: string;
}

/** Words that are only ours, and what they mean. */
const LYRICS: Lyric[] = [
  { word: "bebuu", who: "him", means: "you, said softly" },
  { word: "merko", who: "her", means: "to me" },
  { word: "acchaa", who: "him", means: "okay. or: really?" },
  { word: "bhot", who: "her", means: "very, very much" },
  { word: "ofcss", who: "him", means: "of course, always" },
  { word: "terko", who: "her", means: "to you" },
];

const START = 0.06;
const END = 0.94;

function Line({
  lyric,
  index,
  count,
  p,
}: {
  lyric: Lyric;
  index: number;
  count: number;
  p: MotionValue<number>;
}) {
  const per = (END - START) / LYRICS.length;
  const a = START + index * per;
  // The sung part sweeps across the word like karaoke.
  const fill = useTransform(p, (v) => `${100 - span(v, a, a + per * 0.75) * 100}% 0`);
  const active = useTransform(p, (v) => (v >= a - per * 0.15 && v < a + per * 1.05 ? 1 : 0.28));
  const metaOpacity = useTransform(p, [a + per * 0.4, a + per * 0.7], [0, 1]);
  const metaY = useTransform(p, [a + per * 0.4, a + per * 0.7], [8, 0]);
  return (
    <motion.li className={styles.line} style={{ opacity: active }} data-who={lyric.who}>
      <motion.span className={`${page.display} ${styles.word}`} style={{ backgroundPosition: fill }}>
        {lyric.word}
      </motion.span>
      <motion.span className={styles.meta} style={{ opacity: metaOpacity, y: metaY }}>
        <strong>{lyric.who === "her" ? "Bhavi" : "Aditya"}</strong> &middot; {formatCount(count)} times &middot;{" "}
        <em>{lyric.means}</em>
      </motion.span>
    </motion.li>
  );
}

/**
 * Track 4. Our words as a lyric sheet. Each one lights up as it's "sung",
 * karaoke style, and the sheet scrolls up to keep the line being sung in the
 * middle.
 */
export default function Words({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const narrow = useNarrow();
  const p = useSceneProgress(ref);
  const lineHeight = narrow ? 8.5 : 12;
  const y = useTransform(p, (v) => {
    const at = span(v, START, END) * LYRICS.length - 0.5;
    return `${-Math.min(LYRICS.length - 1, Math.max(0, at)) * lineHeight}rem`;
  });

  return (
    <section
      ref={ref}
      id="track-4"
      className={page.scene}
      style={{ "--length": "420vh" } as CSSProperties}
      aria-labelledby="track-4-title"
    >
      <div className={`${page.stage} ${styles.stage}`}>
        <p className={`${page.trackLabel} ${styles.label}`}>
          <span>04</span>
          <span id="track-4-title">Our Words</span>
        </p>
        <div className={styles.window} style={{ "--line": `${lineHeight}rem` } as CSSProperties}>
          <motion.ol className={styles.sheet} style={{ y }}>
            {LYRICS.map((lyric, i) => (
              <Line
                key={lyric.word}
                lyric={lyric}
                index={i}
                count={almanac.words[lyric.who][lyric.word] ?? 0}
                p={p}
              />
            ))}
          </motion.ol>
        </div>
      </div>
    </section>
  );
}
