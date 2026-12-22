import type { MotionValue } from "motion/react";
import { motion } from "motion/react";
import styles from "./Tonearm.module.css";

/**
 * A tonearm, pivoting just off the record's top right. It turns as a whole
 * around its pivot (the base plate is round, so it looks still); armAngle()
 * in groove.ts says how far to turn it to reach a given day.
 */
export default function Tonearm({ rotate, opacity }: { rotate: MotionValue<number>; opacity: MotionValue<number> }) {
  return (
    <motion.svg viewBox="0 0 200 420" className={styles.arm} style={{ rotate, opacity }} aria-hidden="true">
      <defs>
        <linearGradient id="tonearm-metal" x1="0" x2="1">
          <stop offset="0" stopColor="#8b8479" />
          <stop offset="0.45" stopColor="#f4efe6" />
          <stop offset="1" stopColor="#9a9388" />
        </linearGradient>
      </defs>
      <circle cx="150" cy="52" r="40" fill="#2b2224" />
      <circle cx="150" cy="52" r="30" fill="url(#tonearm-metal)" />
      <rect x="136" y="2" width="28" height="30" rx="5" fill="#3a3133" />
      <path
        d="M150 52 L150 250 Q150 300 118 340 L104 360"
        stroke="url(#tonearm-metal)"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <g transform="rotate(38 104 360)">
        <rect x="88" y="352" width="34" height="44" rx="4" fill="#2b2224" />
        <rect x="96" y="356" width="18" height="10" rx="2" fill="#d9a85b" />
        <path d="M104 396 L104 406" stroke="#f4efe6" strokeWidth="2.5" />
      </g>
      <circle cx="150" cy="52" r="10" fill="#2b2224" />
      <circle cx="150" cy="52" r="4" fill="#d9a85b" />
    </motion.svg>
  );
}
