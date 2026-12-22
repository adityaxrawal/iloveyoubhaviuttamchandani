import { useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  useVelocity,
} from "motion/react";
import type { Almanac } from "../data";
import { formatCount, shortDate } from "../data";
import { ARM_REST, armAngle } from "../groove";
import { usePlayer } from "../playerContext";
import { span, useSceneProgress } from "../useScene";
import Tonearm from "../Tonearm";
import Vinyl from "../Vinyl";
import page from "../record.module.css";
import styles from "./Sleeve.module.css";

/** 33⅓ turns a minute, in degrees a second. */
const PLAYING_SPEED = 200;
const IDLE_SPEED = 24;
/** How far through this scene the needle touches the record, and the song starts. */
const NEEDLE_LANDS = 0.5;

/**
 * Side A opens. The album sits in its maroon sleeve; scrolling slides the
 * record out, puts it on the platter and lowers the needle, and the needle
 * then plays through the year one day at a time.
 */
export default function Sleeve({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const player = usePlayer();
  const p = useSceneProgress(ref);
  const shown = useMotionValue(1);

  const recordX = useTransform(p, [0.06, 0.28, 0.34, 0.46], ["0%", "56%", "56%", "0%"]);
  const recordScale = useTransform(p, [0.34, 0.46], [0.94, 1]);
  const sleeveX = useTransform(p, [0.32, 0.46], ["0%", "-135%"]);
  const sleeveRotate = useTransform(p, [0.32, 0.46], [0, -9]);
  const sleeveOpacity = useTransform(p, [0.4, 0.46], [1, 0]);
  const hintOpacity = useTransform(p, [0, 0.05], [1, 0]);
  const armOpacity = useTransform(p, [0.44, 0.5], [0, 1]);
  const armRotate = useTransform(p, (v) => {
    if (v < NEEDLE_LANDS) return ARM_REST + (armAngle(0) - ARM_REST) * span(v, 0.46, NEEDLE_LANDS);
    return armAngle(span(v, 0.52, 0.97));
  });

  // The record turns on its own; scrolling fast spins it faster, like a hand on the platter.
  const angle = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    const base = player.playing ? PLAYING_SPEED : IDLE_SPEED;
    const push = Math.min(900, Math.abs(velocity.get()) * 0.35);
    angle.set((angle.get() + ((base + push) * delta) / 1000) % 360);
  });

  // Which day the needle is on.
  const [dayIndex, setDayIndex] = useState(-1);
  const n = almanac.days.length;
  const lastP = useRef(0);
  useMotionValueEvent(p, "change", (v) => {
    // The song starts as the needle touches the record, on the way down.
    if (lastP.current < NEEDLE_LANDS && v >= NEEDLE_LANDS) player.autoplay();
    lastP.current = v;
    setDayIndex(v < 0.52 ? -1 : Math.min(n - 1, Math.floor(span(v, 0.52, 0.97) * (n - 1) + 0.5)));
  });
  const day = dayIndex >= 0 ? almanac.days[dayIndex] : null;

  const notes = useMemo(
    () =>
      new Map<string, string>([
        [almanac.startDate, "Track one. The first night."],
        [almanac.busiestDay.date, `Our loudest day: ${formatCount(almanac.busiestDay.count)} messages`],
        [almanac.streak.start, "From here on, not one day missed"],
        [almanac.endDate, "Still playing"],
      ]),
    [almanac],
  );
  const note = useMemo(() => {
    if (dayIndex < 0) return null;
    for (const [date, text] of notes) {
      const at = almanac.days.findIndex((d) => d.date === date);
      if (Math.abs(at - dayIndex) <= 5) return { date, text };
    }
    return null;
  }, [dayIndex, notes, almanac.days]);

  return (
    <header ref={ref} className={page.scene} style={{ "--length": "520vh" } as CSSProperties}>
      <div className={`${page.stage} ${styles.stage}`}>
        <div className={styles.deck}>
          <motion.div className={styles.record} style={reduce ? undefined : { x: recordX, scale: recordScale }}>
            <Vinyl
              days={almanac.days}
              angle={angle}
              label={`A record whose groove is our ${n} days, from ${shortDate(almanac.startDate)} to ${shortDate(almanac.endDate)}.`}
            />
            <Tonearm rotate={armRotate} opacity={reduce ? shown : armOpacity} />
          </motion.div>

          {!reduce && (
            <motion.div
              className={styles.sleeve}
              style={{ x: sleeveX, rotate: sleeveRotate, opacity: sleeveOpacity }}
              aria-hidden="true"
            >
              <span className={styles.catalogue}>AB&ndash;1223 &middot; 92.7 FM</span>
              <span className={styles.sticker}>
                Includes
                <strong>{formatCount(almanac.kisses.him + almanac.kisses.her)}</strong>
                kisses
              </span>
              <div className={styles.cover}>
                <p className={`${page.display} ${page.foil} ${styles.title}`}>
                  Tuned
                  <br />
                  to You
                </p>
                <p className={styles.artists}>Aditya &amp; Bhavi</p>
              </div>
              <span className={styles.spine}>
                {formatCount(almanac.totalMessages)} messages &middot; {almanac.chatDays} nights
              </span>
            </motion.div>
          )}
        </div>

        <h1 className={page.srOnly}>
          Tuned to You, by Aditya and Bhavi: our year of texting, {formatCount(almanac.totalMessages)} messages.
        </h1>

        <div className={styles.below}>
          <AnimatePresence mode="wait">
            {day ? (
              <motion.div
                key="readout"
                className={styles.readout}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
              >
                <span className={styles.now}>Now playing</span>
                <span className={styles.date}>{shortDate(day.date)}</span>
                <span className={styles.count}>
                  {day.count ? `${formatCount(day.count)} messages` : "a quiet day"}
                </span>
              </motion.div>
            ) : (
              <motion.p
                key="hint"
                className={styles.hint}
                style={{ opacity: hintOpacity }}
                exit={{ opacity: 0 }}
              >
                Scroll to play
              </motion.p>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {note && (
              <motion.p
                key={note.date}
                className={`${page.display} ${styles.note}`}
                initial={{ opacity: 0, filter: "blur(6px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(6px)" }}
              >
                {note.text}
              </motion.p>
            )}
          </AnimatePresence>

          {/* Once the needle is down, a way in if the browser kept the song silent.
              Pausing is the player's job, so a stray click here never stops the music. */}
          <AnimatePresence>
            {player.available && !player.playing && day && (
              <motion.button
                key="needle"
                type="button"
                className={styles.needle}
                onClick={player.toggle}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { delay: 0.8 } }}
                exit={{ opacity: 0 }}
              >
                <span className={styles.needleDot} />
                Play our song
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
