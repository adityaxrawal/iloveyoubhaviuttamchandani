import type { Variants } from "motion/react";

/** Soft, slow easing used across the page. */
export const EASE = [0.22, 1, 0.36, 1] as const;

/** A paragraph-sized block rising out of a light blur. */
export const riseIn: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  shown: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1.1, ease: EASE } },
};

/** Lets the children of a block arrive one after another. */
export function stagger(gap = 0.14, delay = 0): Variants {
  return { hidden: {}, shown: { transition: { staggerChildren: gap, delayChildren: delay } } };
}
