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
/** The top of the scale, in messages. */
const SCALE = 90_000;
const RED_FROM = 80_000;
const MAJOR = [0, 20_000, 40_000, 60_000, 80_000];
const MINOR = Array.from({ length: SCALE / 5_000 + 1 }, (_, i) => i * 5_000);

/** Where on the dial a number of messages sits, in degrees from straight up. */
function angleFor(n: number): number {
  return -SWING + (n / SCALE) * SWING * 2;
}

function polar(deg: number, r: number): { x: number; y: number } {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: 100 + Math.cos(a) * r, y: 110 + Math.sin(a) * r };
}

function arc(fromDeg: number, toDeg: number, r: number): string {
  const a = polar(fromDeg, r);
  const b = polar(toDeg, r);
  return `M${a.x} ${a.y} A${r} ${r} 0 0 1 ${b.x} ${b.y}`;
}

interface MeterProps {
  name: string;
  value: number;
  level: MotionValue<number>;
  jitter: MotionValue<number>;
  tone: "her" | "him";
  count: number;
  first: number;
}

/**
 * One analog meter, its needle swinging to how many messages one of us
 * sent, on a scale of 0 to 90k. The lamp in the corner lights in the red.
 */
function Meter({ name, value, level, jitter, tone, count, first }: MeterProps) {
  const reading = useTransform([level, jitter], ([l, j]: number[]) => Math.min(1.03, Math.max(0, value * l + j)));
  const rotate = useTransform(reading, (v) => -SWING + v * SWING * 2);
  const lamp = useTransform(reading, (v) => (v * SCALE >= RED_FROM ? 1 : 0.18));
  return (
    <figure className={styles.meter} data-tone={tone}>
      <div className={styles.face}>
        <svg viewBox="0 0 200 120" className={styles.dial} aria-hidden="true">
          <path d={arc(angleFor(0), angleFor(SCALE), 86)} className={styles.arc} />
          <path d={arc(angleFor(RED_FROM), angleFor(SCALE), 89)} className={styles.red} />
          {MINOR.map((n) => {
            const major = n % 20_000 === 0;
            const a = polar(angleFor(n), 86);
            const b = polar(angleFor(n), major ? 77 : 81);
            return <line key={n} x1={a.x} y1={a.y} x2={b.x} y2={b.y} className={major ? styles.major : styles.tick} />;
          })}
          {MAJOR.map((n) => {
            const p = polar(angleFor(n), 69);
            return (
              <text key={n} x={p.x} y={p.y + 2.5} className={styles.num}>
                {n / 1000}
                {n ? "k" : ""}
              </text>
            );
          })}
          <text x="100" y="80" className={styles.unit}>
            LUV
          </text>
          <text x="100" y="91" className={styles.small}>
            messages
          </text>
        </svg>
        <motion.span className={styles.lamp} style={{ opacity: lamp }} />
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
 * Track 3. A duet, metered like a mixing desk: one meter each, needles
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
            value={almanac.messages.her / SCALE}
            level={level}
            jitter={herJitter}
            count={almanac.messages.her}
            first={almanac.firstToText.her}
          />
          <Meter
            name="Aditya"
            tone="him"
            value={almanac.messages.him / SCALE}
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
