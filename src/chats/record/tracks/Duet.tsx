import { useRef } from "react";
import type { CSSProperties } from "react";
import type { MotionValue } from "motion/react";
import { motion, useAnimationFrame, useMotionValue, useSpring, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import { usePlayer } from "../playerContext";
import { loudness, useSceneProgress } from "../useScene";
import page from "../record.module.css";
import styles from "./Duet.module.css";

const SWING = 48;
const TICKS = Array.from({ length: 11 }, (_, i) => i / 10);

interface MeterProps {
  name: string;
  value: number;
  level: MotionValue<number>;
  jitter: MotionValue<number>;
  tone: "her" | "him";
  count: number;
  first: number;
}

/** One analog VU meter, its needle swinging to how much one of us said. */
function Meter({ name, value, level, jitter, tone, count, first }: MeterProps) {
  const rotate = useTransform([level, jitter], ([l, j]: number[]) => {
    const v = Math.min(1.04, Math.max(0, value * l + j));
    return -SWING + v * SWING * 2;
  });
  return (
    <figure className={styles.meter} data-tone={tone}>
      <div className={styles.face}>
        <svg viewBox="0 0 200 120" className={styles.dial} aria-hidden="true">
          <path d="M28 96 A86 86 0 0 1 172 96" className={styles.arc} />
          <path d="M146 44 A86 86 0 0 1 172 96" className={styles.red} />
          {TICKS.map((t) => {
            const a = ((-SWING + t * SWING * 2 - 90) * Math.PI) / 180;
            const long = t % 0.5 === 0;
            return (
              <line
                key={t}
                x1={100 + Math.cos(a) * 86}
                y1={110 + Math.sin(a) * 86}
                x2={100 + Math.cos(a) * (long ? 74 : 79)}
                y2={110 + Math.sin(a) * (long ? 74 : 79)}
                className={styles.tick}
              />
            );
          })}
          <text x="100" y="80" className={styles.vu}>
            VU
          </text>
        </svg>
        <motion.span className={styles.needle} style={{ rotate }} />
        <span className={styles.pivot} />
        <span className={styles.glass} />
      </div>
      <figcaption>
        <span className={`${page.display} ${styles.name}`}>{name}</span>
        <span className={styles.count}>{formatCount(count)} messages</span>
        <span className={styles.first}>texted first on {first} days</span>
      </figcaption>
    </figure>
  );
}

/**
 * Track 3. A duet, metered like a mixing desk: one VU meter each, needles
 * swinging to how many messages we each sent. They twitch with the music
 * when the record is on.
 */
export default function Duet({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const player = usePlayer();
  const p = useSceneProgress(ref);
  const target = useTransform(p, [0.12, 0.5], [0, 1]);
  const level = useSpring(target, { stiffness: 70, damping: 7, mass: 0.8 });
  const herJitter = useMotionValue(0);
  const himJitter = useMotionValue(0);
  const textOpacity = useTransform(p, [0.05, 0.2], [0, 1]);
  const footOpacity = useTransform(p, [0.55, 0.7], [0, 1]);

  useAnimationFrame(() => {
    const levels = player.levels();
    const loud = loudness(levels);
    herJitter.set(levels ? (levels[3] / 255 - 0.5) * 0.18 + loud * 0.05 : 0);
    himJitter.set(levels ? (levels[6] / 255 - 0.5) * 0.18 + loud * 0.05 : 0);
  });

  const top = Math.max(almanac.messages.her, almanac.messages.him) / 0.9;
  const reply = Math.round((almanac.replySeconds.him + almanac.replySeconds.her) / 2);

  return (
    <section
      ref={ref}
      id="track-3"
      className={page.scene}
      style={{ "--length": "240vh" } as CSSProperties}
      aria-labelledby="track-3-title"
    >
      <div className={`${page.stage} ${styles.stage}`}>
        <motion.div className={styles.head} style={{ opacity: textOpacity }}>
          <p className={page.trackLabel}>
            <span>03</span>
            <span>Duet</span>
          </p>
          <h2 id="track-3-title" className={`${page.display} ${styles.title}`}>
            Who&rsquo;s louder?
          </h2>
        </motion.div>
        <div className={styles.desk}>
          <Meter
            name="Bhavi"
            tone="her"
            value={almanac.messages.her / top}
            level={level}
            jitter={herJitter}
            count={almanac.messages.her}
            first={almanac.firstToText.her}
          />
          <Meter
            name="Aditya"
            tone="him"
            value={almanac.messages.him / top}
            level={level}
            jitter={himJitter}
            count={almanac.messages.him}
            first={almanac.firstToText.him}
          />
        </div>
        <motion.p className={`${page.lede} ${styles.foot}`} style={{ opacity: footOpacity }}>
          And we both answer in about <strong>{reply} seconds</strong>.
        </motion.p>
      </div>
    </section>
  );
}
