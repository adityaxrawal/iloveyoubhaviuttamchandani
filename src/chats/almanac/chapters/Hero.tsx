import { motion, useReducedMotion } from "motion/react";
import type { Almanac } from "../data";
import { formatCount, longDate } from "../data";
import StarField from "../StarField";
import styles from "./Hero.module.css";

export default function Hero({ almanac }: { almanac: Almanac }) {
  const reduceMotion = useReducedMotion();
  const fadeIn = (delay: number) =>
    reduceMotion
      ? {}
      : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 1.4, delay } };

  return (
    <header className={styles.hero}>
      <div className={styles.sky}>
        <StarField
          days={almanac.days}
          revealOnMount
          interactive
          highlight={almanac.busiestDay.date}
          label={`A spiral of ${almanac.chatDays} stars, one for each day we texted, from ${longDate(
            almanac.startDate,
          )} to ${longDate(almanac.endDate)}.`}
        />
      </div>

      <div className={styles.titleBlock}>
        <motion.p className={styles.kicker} {...fadeIn(0.4)}>
          For Bhavi
        </motion.p>
        <motion.h1 className={styles.heading} {...fadeIn(0.8)}>
          Our year, written after dark
        </motion.h1>
      </div>

      <motion.div className={styles.intro} {...fadeIn(2.2)}>
        <p>
          Every star here is a day we texted, starting in the middle on {longDate(almanac.startDate)} and
          winding out to {longDate(almanac.endDate)}. The more we said, the brighter it shines.
        </p>
        <p>
          The gold one is {longDate(almanac.busiestDay.date)}, only {almanac.busiestDay.index} days in, when we
          sent each other {formatCount(almanac.busiestDay.count)} messages.
        </p>
        <p className={styles.hint}>Touch any star to see its day.</p>
      </motion.div>
    </header>
  );
}
