import { motion, useReducedMotion } from "motion/react";
import type { Almanac } from "../data";
import Chapter from "./Chapter";
import { Count } from "../motion";
import page from "../almanac.module.css";
import styles from "./TwelveSeconds.module.css";

const R = 120;

/** Clockwise arc from twelve o'clock covering `fraction` of the dial. */
function arcPath(r: number, fraction: number): string {
  const a = fraction * Math.PI * 2;
  const x = Math.sin(a) * r;
  const y = -Math.cos(a) * r;
  return `M 0 ${-r} A ${r} ${r} 0 ${fraction > 0.5 ? 1 : 0} 1 ${x} ${y}`;
}

/** A stopwatch face with the median reply time swept in gold. */
export default function TwelveSeconds({ almanac }: { almanac: Almanac }) {
  const reduceMotion = useReducedMotion();
  const seconds = Math.max(almanac.replySeconds.him, almanac.replySeconds.her);
  const sweep = seconds / 60;
  const { him, her } = almanac.firstToText;

  const figure = (
    <div className={styles.figure}>
      <svg
        className={styles.watch}
        viewBox="-150 -150 300 300"
        role="img"
        aria-label={`A stopwatch showing ${seconds} seconds, our usual time to reply.`}
      >
        {Array.from({ length: 60 }, (_, s) => {
          const a = (s / 60) * Math.PI * 2;
          const long = s % 5 === 0;
          return (
            <line
              key={s}
              className={long ? styles.tickLong : styles.tick}
              x1={Math.sin(a) * (R - (long ? 12 : 6))}
              y1={-Math.cos(a) * (R - (long ? 12 : 6))}
              x2={Math.sin(a) * R}
              y2={-Math.cos(a) * R}
            />
          );
        })}
        <motion.path
          className={styles.sweep}
          d={arcPath(R - 24, sweep)}
          initial={reduceMotion ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        />
        <text className={styles.seconds} y={18}>
          {seconds}
        </text>
        <text className={styles.unit} y={52}>
          seconds
        </text>
      </svg>

      <div
        className={styles.mornings}
        role="img"
        aria-label={`Of our ${him + her} days, you texted first on ${her} and I did on ${him}.`}
      >
        {Array.from({ length: her + him }, (_, i) => (
          <span key={i} className={i < her ? styles.dotHer : styles.dotHim} />
        ))}
      </div>
      <p className={page.caption}>Each dot is a day, coloured by who said hello first.</p>
    </div>
  );

  return (
    <Chapter id="seconds" numeral="III" title="Twelve seconds" figure={figure}>
      <p>
        When one of us wrote, the other answered in about <strong><Count value={seconds} duration={1.2} /> seconds</strong>. That's the
        middle of all our replies, for you and for me alike. Half the time it was even quicker.
      </p>
      <p>
        You were usually the one to start the day: you texted first on{" "}
        <strong className={page.her}><Count value={her} /> days</strong>, and I got there first on{" "}
        <strong className={page.him}><Count value={him} /></strong>.
      </p>
      <p>
        And you always had more to say. You sent <strong className={page.her}><Count value={almanac.messages.her} /></strong>{" "}
        messages to my <strong className={page.him}><Count value={almanac.messages.him} /></strong>, which I
        loved reading, every one.
      </p>
    </Chapter>
  );
}
