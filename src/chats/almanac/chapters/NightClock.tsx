import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { scaleRadial } from "d3-scale";
import { areaRadial, curveCardinalClosed } from "d3-shape";
import type { Almanac, HourPoint } from "../data";
import { hourLabel } from "../data";
import Chapter from "./Chapter";
import { Count } from "../motion";
import page from "../almanac.module.css";
import styles from "./NightClock.module.css";

const SIZE = 500;
const INNER = 78;
const OUTER = 196;
const TAU = Math.PI * 2;

/** Midnight at the top, hours running clockwise. */
const angleOf = (hour: number) => (hour / 24) * TAU;

export default function NightClock({ almanac }: { almanac: Almanac }) {
  const reduceMotion = useReducedMotion();
  const { hours, peakHour } = almanac;

  const { herPath, himPath, peak } = useMemo(() => {
    const max = Math.max(...hours.map((h) => Math.max(h.him, h.her)));
    const r = scaleRadial().domain([0, max]).range([INNER, OUTER]);
    const area = (key: "him" | "her") =>
      areaRadial<HourPoint>()
        .angle((d) => angleOf(d.hour))
        .innerRadius(INNER)
        .outerRadius((d) => r(d[key]))
        .curve(curveCardinalClosed.tension(0.35))(hours) ?? "";
    const a = angleOf(peakHour);
    const pr = r(Math.max(hours[peakHour].him, hours[peakHour].her)) + 14;
    return {
      herPath: area("her"),
      himPath: area("him"),
      peak: { x: Math.sin(a) * pr, y: -Math.cos(a) * pr },
    };
  }, [hours, peakHour]);

  const ticks = [0, 6, 12, 18];
  const grow = reduceMotion
    ? {}
    : {
        initial: { scale: 0.6, opacity: 0 },
        whileInView: { scale: 1, opacity: 1 },
        viewport: { once: true, amount: 0.5 },
        transition: { duration: 1.6, ease: [0.22, 1, 0.36, 1] as const },
      };

  const figure = (
    <svg
      className={styles.clock}
      viewBox={`${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`}
      role="img"
      aria-label={`A 24-hour clock of when we texted. Both of us text most at ${hourLabel(peakHour)}.`}
    >
      {Array.from({ length: 24 }, (_, h) => {
        const a = angleOf(h);
        const long = h % 6 === 0;
        return (
          <line
            key={h}
            className={styles.tick}
            x1={Math.sin(a) * (INNER - (long ? 14 : 8))}
            y1={-Math.cos(a) * (INNER - (long ? 14 : 8))}
            x2={Math.sin(a) * (INNER - 3)}
            y2={-Math.cos(a) * (INNER - 3)}
          />
        );
      })}
      <circle className={styles.ring} r={INNER} />
      <circle className={styles.ringFaint} r={OUTER} />

      <motion.g {...grow}>
        <path className={styles.her} d={herPath} />
        <path className={styles.him} d={himPath} />
      </motion.g>

      {ticks.map((h) => {
        const a = angleOf(h);
        const r = OUTER + 22;
        return (
          <text key={h} className={styles.hourLabel} x={Math.sin(a) * r} y={-Math.cos(a) * r + 5}>
            {hourLabel(h)}
          </text>
        );
      })}

      <line
        className={styles.peakLine}
        x1={(peak.x / Math.hypot(peak.x, peak.y)) * INNER}
        y1={(peak.y / Math.hypot(peak.x, peak.y)) * INNER}
        x2={peak.x}
        y2={peak.y}
      />
      <circle className={styles.peakDot} cx={peak.x} cy={peak.y} r={4} />
      <text className={styles.centreBig} y={6}>
        {hourLabel(peakHour)}
      </text>
      <text className={styles.centreSmall} y={30}>
        our hour
      </text>
    </svg>
  );

  return (
    <Chapter id="clock" numeral="I" title="Our clock" figure={figure}>
      <p>
        Most of our year happened after the lights went off. Between 10 PM and 2 AM we sent{" "}
        <strong><Count value={Math.round(almanac.lateShare * 100)} />%</strong> of everything we ever said to each other.
      </p>
      <p>
        The <span className={page.her}>rose</span> shape is you and the <span className={page.him}>blue</span> one
        is me. They swell at the same moment every night: {hourLabel(peakHour)}, when neither of us is
        ready to say goodnight.
      </p>
      <p>
        You sent <strong className={page.her}><Count value={almanac.hours[peakHour].her} /></strong> messages at
        that hour alone. I sent <strong className={page.him}><Count value={almanac.hours[peakHour].him} /></strong>.
      </p>
    </Chapter>
  );
}
