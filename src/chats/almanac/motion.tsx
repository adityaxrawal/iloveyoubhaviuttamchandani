import { useEffect, useRef } from "react";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import type { Variants } from "motion/react";
import { EASE, stagger } from "./motionVariants";
import { formatCount } from "./data";
import page from "./almanac.module.css";

const wordIn: Variants = {
  hidden: { opacity: 0, y: "0.55em", filter: "blur(10px)" },
  shown: { opacity: 1, y: "0em", filter: "blur(0px)", transition: { duration: 1, ease: EASE } },
};

/**
 * Text that writes itself in word by word. Screen readers get the whole
 * sentence at once.
 */
export function SplitWords({ text, gap = 0.07, delay = 0 }: { text: string; gap?: number; delay?: number }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <>{text}</>;
  const words = text.split(" ");
  return (
    <>
    <span className={page.srOnly}>{text}</span>
    <motion.span
      aria-hidden="true"
      variants={stagger(gap, delay)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.6 }}
    >
      {words.map((word, i) => (
        <motion.span key={i} className={page.word} variants={wordIn}>
          {i < words.length - 1 ? `${word} ` : word}
        </motion.span>
      ))}
    </motion.span>
    </>
  );
}

/**
 * A number that counts up from zero the first time it scrolls into view.
 * Before that it already shows its final value, so nothing is ever wrong.
 */
export function Count({ value, duration = 1.8 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!inView || reduceMotion || !node) return;
    const controls = animate(0, value, {
      duration,
      ease: EASE,
      onUpdate: (v) => {
        node.textContent = formatCount(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, reduceMotion, value, duration]);

  return <span ref={ref}>{formatCount(value)}</span>;
}
