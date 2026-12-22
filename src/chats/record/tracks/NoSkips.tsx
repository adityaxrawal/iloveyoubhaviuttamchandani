import { useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion, useMotionValueEvent } from "motion/react";
import type { Almanac } from "../data";
import { formatCount, longDate, shortDate } from "../data";
import { useCanvas } from "../useCanvas";
import { span, useSceneProgress } from "../useScene";
import page from "../record.module.css";
import styles from "./NoSkips.module.css";

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/**
 * Track 2. The whole year as one soundwave, a bar a day. The playhead
 * scrubs along as you scroll and the counter shows how many days in a row
 * we've gone without missing one. It drops to zero at the four quiet days
 * in November, and then never again.
 */
export default function NoSkips({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const p = useSceneProgress(ref);
  const { days } = almanac;
  const n = days.length;
  const max = Math.max(...days.map((d) => d.count));

  const runs = useMemo(() => {
    const out: number[] = [];
    days.forEach((d, i) => out.push(d.count > 0 ? (out[i - 1] ?? 0) + 1 : 0));
    return out;
  }, [days]);

  const [at, setAt] = useState(n - 1);
  const head = () => span(p.get(), 0.08, 0.9);

  const { canvasRef, redraw } = useCanvas((ctx, { width, height }) => {
    const mid = height * 0.44;
    const amp = height * 0.4;
    const w = width / n;
    const x0 = head() * width;
    for (let i = 0; i < n; i++) {
      const d = days[i];
      const x = i * w;
      const played = x < x0;
      if (d.count === 0) {
        ctx.fillStyle = played ? "rgba(238, 159, 172, 0.9)" : "rgba(238, 159, 172, 0.25)";
        ctx.fillRect(x + w * 0.2, mid - 1, Math.max(1, w * 0.6), 2);
        continue;
      }
      const h = Math.max(2, Math.sqrt(d.count / max) * amp);
      ctx.fillStyle = played
        ? d.inStreak
          ? "rgba(241, 207, 142, 0.95)"
          : "rgba(243, 230, 211, 0.75)"
        : "rgba(243, 230, 211, 0.1)";
      ctx.fillRect(x + w * 0.15, mid - h, Math.max(0.8, w * 0.7), h * 2);
    }

    // Months along the bottom.
    ctx.font = "600 11px Syne, system-ui, sans-serif";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = "rgba(243, 230, 211, 0.45)";
    const every = width < 600 ? 2 : 1;
    let shown = 0;
    days.forEach((d, i) => {
      if (d.date.endsWith("-01")) {
        if (shown++ % every === 0) ctx.fillText(MONTH.format(Date.parse(d.date)), i * w, height - 4);
      }
    });

    // The playhead.
    ctx.fillStyle = "#f3e6d3";
    ctx.fillRect(x0 - 0.75, mid - amp - 8, 1.5, amp * 2 + 16);
    ctx.shadowColor = "rgba(241, 207, 142, 0.9)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(x0, mid - amp - 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  });

  useMotionValueEvent(p, "change", () => {
    redraw();
    setAt(Math.min(n - 1, Math.floor(head() * n)));
  });

  const run = runs[at];
  const skipped = days[at].count === 0;

  return (
    <section
      ref={ref}
      id="track-2"
      className={page.scene}
      style={{ "--length": "320vh" } as CSSProperties}
      aria-labelledby="track-2-title"
    >
      <div className={`${page.stage} ${styles.stage}`}>
        <div className={styles.top}>
          <p className={page.trackLabel}>
            <span>02</span>
            <span id="track-2-title">No Skips</span>
          </p>
          <div className={styles.counter} aria-live="off">
            <span className={`${page.display} ${styles.run}`} data-skip={skipped || undefined}>
              {run}
            </span>
            <span className={styles.unit}>
              {run === 1 ? "day" : "days"} in a row
              <small>{shortDate(days[at].date)}</small>
            </span>
          </div>
        </div>

        <canvas
          ref={canvasRef}
          className={styles.wave}
          role="img"
          aria-label={`Every day from ${longDate(almanac.startDate)} to ${longDate(almanac.endDate)}. The longest run without a missed day is ${almanac.streak.length} days, from ${longDate(almanac.streak.start)}.`}
        />

        <AnimatePresence mode="wait">
          {skipped ? (
            <motion.p key="skip" className={`${page.lede} ${styles.caption}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              A skip. The only ones all year.
            </motion.p>
          ) : run >= almanac.streak.length - 1 ? (
            <motion.p key="end" className={`${page.lede} ${styles.caption}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              Since {longDate(almanac.streak.start)}, not a single day without us.{" "}
              <strong>{formatCount(almanac.streak.length)} and counting.</strong>
            </motion.p>
          ) : (
            <motion.p key="none" className={`${page.lede} ${styles.caption}`} initial={{ opacity: 0 }} animate={{ opacity: 0 }} />
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
