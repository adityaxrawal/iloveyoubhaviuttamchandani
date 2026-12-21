import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import type { MotionValue } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import { useNarrow } from "../useNarrow";
import page from "../dhaaga.module.css";
import styles from "./Clothesline.module.css";

interface Word {
  word: string;
  who: "her" | "him";
  meaning: string;
}

/** The words only we use, hung out to dry. */
const WORDS: Word[] = [
  { word: "merko", who: "her", meaning: "Mujhe. Jaise: jo tum kha rahe ho, merko bhi." },
  { word: "acchaa", who: "him", meaning: "Okay. Ya sach mein? Kitne 'a' hain, us pe depend." },
  { word: "bhot", who: "her", meaning: "Bahut. Ek 'a' kam, pyaar zyada." },
  { word: "bebuu", who: "him", meaning: "Tum." },
  { word: "terko", who: "her", meaning: "Tujhe. Aksar uske baad koi kaam jo maine nahi kiya." },
  { word: "ofcss", who: "him", meaning: "Of course, extra 's' ke saath." },
];

/** A cloth tag on the line. It sways when the page moves, and turns over when tapped. */
function Tag({
  item,
  count,
  sway,
  phase,
}: {
  item: Word;
  count: number;
  sway: MotionValue<number>;
  phase: number;
}) {
  const [flipped, setFlipped] = useState(false);
  const rotate = useTransform(sway, (v) => v * (0.7 + phase * 0.5) + (phase - 0.5) * 6);
  const name = item.who === "her" ? "Bhavi" : "Aditya";
  return (
    <motion.button
      type="button"
      className={`${styles.tag} ${item.who === "her" ? styles.tagHer : styles.tagHim}`}
      style={{ rotate }}
      onClick={() => setFlipped((f) => !f)}
      aria-pressed={flipped}
      aria-label={`${item.word}: ${item.meaning} ${name} typed it ${count} times.`}
    >
      <span className={styles.peg} aria-hidden="true" />
      <motion.span
        className={styles.inner}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ type: "spring", stiffness: 160, damping: 18 }}
        aria-hidden="true"
      >
        <span className={styles.front}>
          <span className={`${page.display} ${styles.word}`}>{item.word}</span>
          <span className={styles.count}>
            {formatCount(count)} baar, {name}
          </span>
        </span>
        <span className={styles.back}>{item.meaning}</span>
      </motion.span>
    </motion.button>
  );
}

function Line({ items, almanac, sway, anchors }: { items: Word[]; almanac: Almanac; sway: MotionValue<number>; anchors: boolean }) {
  return (
    <div className={styles.line}>
      {anchors && <span className={page.anchor} data-thread="" style={{ left: "0%", top: "1.2rem" }} />}
      <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className={styles.rope} aria-hidden="true">
        <path d="M 0 20 Q 500 120 1000 20" />
      </svg>
      <div className={styles.tags}>
        {items.map((item, i) => (
          <Tag
            key={item.word}
            item={item}
            count={almanac.words[item.who][item.word] ?? 0}
            sway={sway}
            phase={(i * 0.37) % 1}
          />
        ))}
      </div>
      {anchors && <span className={page.anchor} data-thread="" style={{ left: "100%", top: "1.2rem" }} />}
    </div>
  );
}

export default function Clothesline({ almanac }: { almanac: Almanac }) {
  const narrow = useNarrow();
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  // Scrolling is the breeze: fast scrolling swings the tags, then they settle.
  const breeze = useTransform(velocity, (v) => (reduceMotion ? 0 : Math.max(-14, Math.min(14, -v / 180))));
  const sway = useSpring(breeze, { stiffness: 60, damping: 6, mass: 0.8 });

  const rows = narrow ? [WORDS.slice(0, 3), WORDS.slice(3)] : [WORDS];

  return (
    <section ref={ref} className={styles.scene} aria-labelledby="words-title">
      <h2 id="words-title" className={`${page.display} ${styles.title}`}>
        Humari dictionary
      </h2>
      <p className={`${page.note} ${styles.hint}`}>
        Yeh shabd kisi aur ki dictionary mein nahi hain. Kisi pe bhi tap karo.
      </p>
      {rows.map((items, i) => (
        <Line key={i} items={items} almanac={almanac} sway={sway} anchors={i === 0} />
      ))}
    </section>
  );
}
