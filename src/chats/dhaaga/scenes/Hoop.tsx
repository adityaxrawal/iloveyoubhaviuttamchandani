import { useMemo, useRef } from "react";
import type { MotionValue } from "motion/react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac, Day } from "../data";
import page from "../dhaaga.module.css";
import styles from "./Hoop.module.css";

const W = 600;
const H = 640;
const CX = 300;
const CY = 340;
const CELL = 12.5;
const ROW = 26;
const GRID_W = 31 * CELL;

interface Row {
  label: string;
  running: string;
  crosses: string;
  holes: { x: number; y: number }[];
}

function buildRows(days: Day[]): Row[] {
  const rows = new Map<string, Row>();
  const months: string[] = [];
  for (const day of days) {
    const month = day.date.slice(0, 7);
    if (!rows.has(month)) {
      months.push(month);
      rows.set(month, { label: month, running: "", crosses: "", holes: [] });
    }
  }
  const top = CY - (months.length * ROW) / 2 + ROW / 2;
  for (const day of days) {
    const r = months.indexOf(day.date.slice(0, 7));
    const row = rows.get(months[r])!;
    const x = CX - GRID_W / 2 + (Number(day.date.slice(8, 10)) - 0.5) * CELL;
    const y = top + r * ROW;
    if (day.count === 0) row.holes.push({ x, y });
    else if (day.inStreak) {
      row.crosses += `M ${x - 4} ${y - 4} L ${x + 4} ${y + 4} M ${x + 4} ${y - 4} L ${x - 4} ${y + 4} `;
    } else {
      row.running += `M ${x - 4} ${y} L ${x + 4} ${y} `;
    }
  }
  return months.map((m) => rows.get(m)!);
}

/** One month of stitches, sewn in as the hoop scrolls into view. */
function StitchRow({ row, index, count, progress }: { row: Row; index: number; count: number; progress: MotionValue<number> }) {
  const length = useTransform(progress, [index / (count + 1), (index + 2) / (count + 1)], [0, 1]);
  return (
    <>
      {row.running && <motion.path d={row.running} className={styles.running} style={{ pathLength: length }} />}
      {row.crosses && <motion.path d={row.crosses} className={styles.cross} style={{ pathLength: length }} />}
      {row.holes.map((h, i) => (
        <circle key={i} cx={h.x} cy={h.y} r={2.6} className={styles.hole} />
      ))}
    </>
  );
}

export default function Hoop({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const rows = useMemo(() => buildRows(almanac.days), [almanac.days]);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "center 0.45"] });
  const full = useTransform(scrollYProgress, () => 1);
  const quiet = almanac.days.length - almanac.chatDays;

  return (
    <section ref={ref} className={styles.scene} aria-labelledby="hoop-title">
      <div className={styles.words}>
        <h2 id="hoop-title" className={`${page.display} ${styles.big}`}>
          229 din
        </h2>
        <p className={page.note}>
          7 December se, ek bhi din nahi chhoota. Na busy din, na thake hue.
        </p>
        <p className={`${page.note} ${styles.small}`}>
          Laal taanke woh din hain. Poore saal mein hum sirf {quiet} din chup rahe.
        </p>
      </div>

      <figure className={styles.figure}>
        <span className={page.anchor} data-thread="" style={{ left: "4%", top: "53%" }} />
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className={styles.svg}
          role="img"
          aria-label={`An embroidery hoop with one stitch for every day of the year, a row for each month. The ${almanac.streak.length} days in a row are red cross-stitches.`}
        >
          <defs>
            <pattern id="linen" width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill="#f7ecd2" />
              <path d="M0 3 H6 M3 0 V6" stroke="rgba(150, 110, 50, 0.14)" strokeWidth="1" />
            </pattern>
            <clipPath id="hoop-cloth">
              <circle cx={CX} cy={CY} r={262} />
            </clipPath>
          </defs>

          {/* The clasp at the top of the hoop. */}
          <rect x={CX - 22} y={CY - 298} width={44} height={26} rx={5} className={styles.clasp} />
          <circle cx={CX} cy={CY - 285} r={6} className={styles.screw} />

          <circle cx={CX} cy={CY} r={262} fill="url(#linen)" />
          <g clipPath="url(#hoop-cloth)">
            {rows.map((row, i) => (
              <StitchRow
                key={row.label}
                row={row}
                index={i}
                count={rows.length}
                progress={reduceMotion ? full : scrollYProgress}
              />
            ))}
          </g>
          <circle cx={CX} cy={CY} r={270} className={styles.woodOuter} />
          <circle cx={CX} cy={CY} r={262} className={styles.woodInner} />
        </svg>
        <span className={page.anchor} data-thread="" style={{ left: "96%", top: "53%" }} />
      </figure>
    </section>
  );
}
