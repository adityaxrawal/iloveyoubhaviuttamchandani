import type { RefObject } from "react";
import { useMotionValue, useReducedMotion, useScroll } from "motion/react";
import type { MotionValue } from "motion/react";

/**
 * How far through a tall, pinned scene the reader has scrolled, 0 to 1.
 * With reduced motion the scenes aren't pinned, so they show their end state.
 */
export function useSceneProgress(ref: RefObject<HTMLElement | null>): MotionValue<number> {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const done = useMotionValue(1);
  return reduce ? done : scrollYProgress;
}

/** Clamp v to [0, 1] after mapping [a, b] onto it. */
export function span(v: number, a: number, b: number): number {
  return Math.min(1, Math.max(0, (v - a) / (b - a)));
}

/** Average loudness of the music right now, 0 to 1 (0 when it isn't playing). */
export function loudness(levels: Uint8Array | null): number {
  if (!levels?.length) return 0;
  let sum = 0;
  for (let i = 0; i < levels.length; i++) sum += levels[i];
  return sum / levels.length / 255;
}
