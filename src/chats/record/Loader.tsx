import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useSpring,
} from "motion/react";
import page from "./record.module.css";
import styles from "./Loader.module.css";

/** Stay up at least this long, so the record never just flickers past. */
const MIN_SHOWN_MS = 1600;
const GROOVES = Array.from({ length: 13 }, (_, i) => 46 + i * 4);

/**
 * While our song downloads: a small record spins on the platter, a gold ring
 * fills around it, and the tonearm creeps inward with the download. At 100%
 * the arm lifts, the record stops, and she taps it to drop the needle.
 *
 * That tap matters: browsers only let a page play sound after a click, tap
 * or key press, and scrolling never counts. Her tap here is what lets the
 * song start by itself later, when the needle lands on the big record.
 */
export default function Loader({
  loaded,
  ready,
  onDone,
}: {
  loaded: number;
  ready: boolean;
  onDone: () => void;
}) {
  const progress = useSpring(0, {
    stiffness: 60,
    damping: 20,
    restDelta: 0.0005,
  });
  const [shown, setShown] = useState(0);
  const percent = Math.round(shown * 100);
  const shownAt = useRef(performance.now());
  const doneRef = useRef(false);
  /** True once the song is here and the record waits for her tap. */
  const [waiting, setWaiting] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    progress.set(ready ? 1 : loaded);
  }, [loaded, ready, progress]);

  useMotionValueEvent(progress, "change", (v) => {
    setShown(v);
  });

  // Once the song is here, the ring is full and the record has had its moment, wait for her tap.
  useEffect(() => {
    if (!ready || doneRef.current) return;
    let timer = 0;
    const check = () => {
      const waited = performance.now() - shownAt.current;
      if (progress.get() >= 0.995 && waited >= MIN_SHOWN_MS) {
        doneRef.current = true;
        setWaiting(true);
      } else {
        timer = window.setTimeout(check, 80);
      }
    };
    check();
    return () => window.clearTimeout(timer);
  }, [ready, progress]);

  useEffect(() => {
    if (waiting) buttonRef.current?.focus({ preventScroll: true });
  }, [waiting]);

  // Off the record at 0, on the outer groove once loading starts, near the label at 100%.
  // Back on its rest while the record waits for her.
  const armAngle = waiting
    ? -14
    : shown < 0.04
      ? -14 + (shown / 0.04) * 14
      : ((shown - 0.04) / 0.96) * 15;

  return (
    <motion.div
      className={styles.loader}
      role="status"
      aria-live="polite"
      aria-label={
        waiting
          ? "Our song is ready. Tap the record to drop the needle."
          : `Loading our song, ${percent}%`
      }
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        transition: { duration: 0.9, ease: [0.4, 0, 0.2, 1] },
      }}
    >
      <div className={page.velvet} aria-hidden="true" />

      {/* The player's own unlock listens for this press, so it lets the song play later. */}
      <button
        ref={buttonRef}
        type="button"
        className={styles.recordButton}
        disabled={!waiting}
        data-waiting={waiting || undefined}
        onClick={onDone}
        aria-label="Tap the record to drop the needle"
      >
        <motion.svg
          className={styles.deck}
          viewBox="0 0 260 260"
          aria-hidden="true"
          exit={{ scale: 0.86, opacity: 0, transition: { duration: 0.6 } }}
        >
          <defs>
            <radialGradient id="loader-label" cx="40%" cy="35%" r="75%">
              <stop offset="0" stopColor="#c81b30" />
              <stop offset="1" stopColor="#7a0b18" />
            </radialGradient>
            <linearGradient id="loader-sheen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff" stopOpacity="0" />
              <stop offset="0.5" stopColor="#fff" stopOpacity="0.14" />
              <stop offset="1" stopColor="#fff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="loader-metal" x1="0" x2="1">
              <stop offset="0" stopColor="#8b8479" />
              <stop offset="0.45" stopColor="#f4efe6" />
              <stop offset="1" stopColor="#9a9388" />
            </linearGradient>
          </defs>

          {/* The download: a gold ring that fills as the song arrives. */}
          <circle cx="130" cy="130" r="122" className={styles.track} />
          <motion.circle
            cx="130"
            cy="130"
            r="122"
            transform="rotate(-90 130 130)"
            className={styles.ring}
            style={{ pathLength: progress }}
          />

          {/* The record, turning. */}
          <g className={styles.spin} data-stopped={waiting || undefined}>
            <circle cx="130" cy="130" r="104" fill="#121014" />
            {GROOVES.map((r) => (
              <circle
                key={r}
                cx="130"
                cy="130"
                r={r}
                className={styles.groove}
              />
            ))}
            <path
              d="M130 26 A104 104 0 0 1 234 130 L130 130 Z"
              fill="url(#loader-sheen)"
            />
            <path
              d="M130 234 A104 104 0 0 1 26 130 L130 130 Z"
              fill="url(#loader-sheen)"
            />
            <circle cx="130" cy="130" r="38" fill="url(#loader-label)" />
            <circle cx="130" cy="130" r="34" className={styles.labelRing} />
            <text x="130" y="126" className={styles.labelTitle}>
              Ek Din Aap
            </text>
            <text x="130" y="142" className={styles.labelSmall}>
              Side A
            </text>
            <circle cx="130" cy="130" r="3" fill="#f3e6d3" />
          </g>

          {/* The tonearm, pivoting off the top right and creeping inward. */}
          <g transform={`rotate(${armAngle} 236 26)`}>
            <circle cx="236" cy="26" r="15" fill="#2b2224" />
            <circle cx="236" cy="26" r="10" fill="url(#loader-metal)" />
            <path
              d="M236 26 L236 120 Q236 150 214 176"
              className={styles.armTube}
            />
            <g transform="rotate(38 212 178)">
              <rect
                x="204"
                y="172"
                width="16"
                height="20"
                rx="2.5"
                fill="#2b2224"
              />
              <rect
                x="208"
                y="174"
                width="8"
                height="5"
                rx="1"
                fill="#d9a85b"
              />
            </g>
            <circle cx="236" cy="26" r="3.5" fill="#d9a85b" />
          </g>
        </motion.svg>
      </button>

      <div className={styles.caption}>
        <AnimatePresence mode="wait" initial={false}>
          {waiting ? (
            <motion.div
              key="tap"
              className={styles.captionInner}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <p className={`${page.display} ${styles.title}`}>
                Tap the record
              </p>
              <p className={styles.percent}>to drop the needle</p>
            </motion.div>
          ) : (
            <motion.div
              key="loading"
              className={styles.captionInner}
              exit={{ opacity: 0, y: -8 }}
            >
              <p className={`${page.display} ${styles.title}`}>
                Pressing our record
              </p>
              <p className={styles.percent}>
                <span>{percent}</span>%
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
