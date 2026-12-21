import { Children, useRef } from "react";
import type { ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { SplitWords } from "../motion";
import { EASE, riseIn, stagger } from "../motionVariants";
import page from "../almanac.module.css";

interface ChapterProps {
  /** Roman numeral; the chapters are read in order. */
  numeral: string;
  title: string;
  children: ReactNode;
  figure: ReactNode;
  /** Put the figure on the left on wide screens. */
  flip?: boolean;
  id?: string;
}

/**
 * A chapter of the almanac: a short passage beside its figure. The title
 * writes itself in, the paragraphs follow one by one, and the figure
 * surfaces out of a blur and drifts a little slower than the page.
 */
export default function Chapter({ numeral, title, children, figure, flip, id }: ChapterProps) {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const headingId = id ? `${id}-title` : undefined;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], [50, -50]);

  const viewport = { once: true, amount: 0.25 };
  const animated = !reduceMotion;

  return (
    <section ref={ref} className={`${page.chapter} ${flip ? page.flip : ""}`} aria-labelledby={headingId}>
      <motion.div
        className={page.prose}
        variants={stagger(0.16)}
        initial={animated ? "hidden" : false}
        whileInView="shown"
        viewport={viewport}
      >
        <motion.span className={page.numeral} aria-hidden="true" variants={riseIn}>
          {numeral}
        </motion.span>
        <h2 className={page.title} id={headingId}>
          <SplitWords text={title} />
        </h2>
        {Children.map(children, (child) => (
          <motion.div variants={riseIn}>{child}</motion.div>
        ))}
      </motion.div>

      <motion.figure
        className={page.figure}
        style={animated ? { y: drift } : undefined}
        initial={animated ? { opacity: 0, scale: 0.92, filter: "blur(12px)" } : false}
        whileInView={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        viewport={viewport}
        transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
      >
        {figure}
      </motion.figure>
    </section>
  );
}
