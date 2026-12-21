import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import type { Almanac } from "../data";
import { longDate } from "../data";
import Chapter from "./Chapter";
import { Count } from "../motion";
import styles from "./Thread.module.css";

const CELL = 18;
const ROW = 30;
const LEFT = 84;
const TOP = 16;

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

/**
 * The year as a calendar, one row per month and one column per date. A red
 * thread runs through every day of the longest unbroken streak.
 */
export default function Thread({ almanac }: { almanac: Almanac }) {
  const reduceMotion = useReducedMotion();

  const { cells, rows, threadPath, width, height } = useMemo(() => {
    const months: string[] = [];
    const max = Math.max(...almanac.days.map((d) => d.count));
    const cells = almanac.days.map((day) => {
      const ym = day.date.slice(0, 7);
      if (months.at(-1) !== ym) months.push(ym);
      const row = months.length - 1;
      const col = Number(day.date.slice(8, 10)) - 1;
      return {
        day,
        x: LEFT + col * CELL + CELL / 2,
        y: TOP + row * ROW + ROW / 2,
        r: day.count === 0 ? 0 : 1.6 + Math.sqrt(day.count / max) * 5.4,
      };
    });

    // The thread: straight along a row, then a loose loop past the right
    // edge and back to the start of the next row, like stitching.
    const streak = cells.filter((c) => c.day.inStreak);
    let d = "";
    streak.forEach((c, i) => {
      if (i === 0) {
        d = `M ${c.x} ${c.y}`;
        return;
      }
      const prev = streak[i - 1];
      if (c.y === prev.y) {
        d += ` L ${c.x} ${c.y}`;
      } else {
        const edge = LEFT + 31 * CELL + 10;
        const mid = (prev.y + c.y) / 2;
        d += ` C ${edge} ${prev.y}, ${edge} ${mid}, ${(edge + LEFT) / 2} ${mid}`;
        d += ` S ${LEFT - 14} ${c.y}, ${c.x} ${c.y}`;
      }
    });

    return {
      cells,
      rows: months.map((ym, i) => ({
        ym,
        y: TOP + i * ROW + ROW / 2,
        label: MONTH.format(Date.parse(`${ym}-01T00:00:00Z`)),
        year: ym.endsWith("-01") || i === 0 ? ym.slice(0, 4) : "",
      })),
      threadPath: d,
      width: LEFT + 31 * CELL + 24,
      height: TOP * 2 + months.length * ROW,
    };
  }, [almanac.days]);

  const draw = reduceMotion
    ? {}
    : {
        initial: { pathLength: 0 },
        whileInView: { pathLength: 1 },
        viewport: { once: true, amount: 0.4 },
        transition: { duration: 4, ease: "easeInOut" as const },
      };

  const figure = (
    <svg
      className={styles.calendar}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`A calendar of the year, with a red thread through the ${almanac.streak.length} days in a row we texted, from ${longDate(
        almanac.streak.start,
      )} to ${longDate(almanac.streak.end)}.`}
    >
      {rows.map((row) => (
        <g key={row.ym}>
          <text className={styles.month} x={LEFT - 14} y={row.y + 5}>
            {row.label}
          </text>
          {row.year && (
            <text className={styles.year} x={4} y={row.y + 5}>
              {row.year}
            </text>
          )}
        </g>
      ))}
      {cells.map(({ day, x, y, r }) =>
        r > 0 ? (
          <circle key={day.date} className={day.inStreak ? styles.dayStreak : styles.day} cx={x} cy={y} r={r} />
        ) : (
          <circle key={day.date} className={styles.dayEmpty} cx={x} cy={y} r={1.5} />
        ),
      )}
      <motion.path className={styles.thread} d={threadPath} {...draw} />
    </svg>
  );

  return (
    <Chapter id="thread" numeral="II" title="The unbroken thread" figure={figure} flip>
      <p>
        From <strong>{longDate(almanac.streak.start)}</strong> to the last day here, we didn't miss a single
        one. Not on the busy days, not on the tired ones.
      </p>
      <p>
        That's <strong><Count value={almanac.streak.length} /> days</strong> in a row, and the red thread runs through every
        one of them. Out of {almanac.days.length} days in all, we talked on {almanac.chatDays}.
      </p>
    </Chapter>
  );
}
