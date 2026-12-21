import { useId } from "react";
import styles from "./TinCan.module.css";

interface TinCanProps {
  /** Written on the label by hand. */
  name: string;
  /** The label's paint. */
  color: string;
  /** Which side the thread leaves from, so the cans can face each other. */
  threadSide: "left" | "right";
  /** Half-closed, happy eyes for the end of the story. */
  content?: boolean;
  className?: string;
  /** Placement when the can is drawn inside another SVG. */
  x?: number;
  y?: number;
  width?: number;
}

/**
 * One of the two tin-can phones: Bhavi's and Aditya's. They are the only
 * characters on the page, and the red thread always runs between them.
 */
export default function TinCan({ name, color, threadSide, content, className, x, y, width }: TinCanProps) {
  const id = useId().replace(/:/g, "");
  const metal = `metal-${id}`;
  const rim = `rim-${id}`;
  const knotX = threadSide === "right" ? 86 : 14;

  return (
    <svg
      viewBox="0 0 100 132"
      x={x}
      y={y}
      width={width}
      height={width === undefined ? undefined : (width * 132) / 100}
      className={`${styles.can} ${className ?? ""}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={metal} x1="0" x2="1">
          <stop offset="0" stopColor="#8f8a7f" />
          <stop offset="0.28" stopColor="#e9e5dc" />
          <stop offset="0.45" stopColor="#fbf9f4" />
          <stop offset="0.75" stopColor="#bdb7aa" />
          <stop offset="1" stopColor="#7d786d" />
        </linearGradient>
        <linearGradient id={rim} x1="0" x2="1">
          <stop offset="0" stopColor="#6f6a60" />
          <stop offset="0.5" stopColor="#d9d4c9" />
          <stop offset="1" stopColor="#6f6a60" />
        </linearGradient>
      </defs>

      {/* Shadow on the cloth. */}
      <ellipse cx="50" cy="124" rx="38" ry="5" fill="rgba(90, 40, 0, 0.28)" />

      {/* Body, ribs and rims. */}
      <path d="M15 20 V114 A35 8 0 0 0 85 114 V20 Z" fill={`url(#${metal})`} />
      <g stroke="rgba(90, 80, 70, 0.35)" strokeWidth="0.8" fill="none">
        <path d="M15 28 A35 8 0 0 0 85 28" />
        <path d="M15 104 A35 8 0 0 0 85 104" />
      </g>
      <ellipse cx="50" cy="20" rx="35" ry="8" fill={`url(#${rim})`} />
      <ellipse cx="50" cy="20" rx="30" ry="5.5" fill="#4a453d" />

      {/* The painted label, a little uneven like it was done by hand. */}
      <path d="M15 58 Q50 64 85 57 V92 Q50 99 15 93 Z" fill={color} />
      <text x="50" y="84" className={styles.name} textAnchor="middle">
        {name}
      </text>

      {/* Face. */}
      <g className={content ? styles.content : styles.eyes}>
        {content ? (
          <>
            <path d="M33 41 Q38 36 43 41" />
            <path d="M57 41 Q62 36 67 41" />
          </>
        ) : (
          <>
            <ellipse cx="38" cy="40" rx="3.4" ry="4.6" />
            <ellipse cx="62" cy="40" rx="3.4" ry="4.6" />
          </>
        )}
      </g>
      <ellipse cx="29" cy="48" rx="5" ry="2.6" fill="#e86a8c" opacity="0.45" />
      <ellipse cx="71" cy="48" rx="5" ry="2.6" fill="#e86a8c" opacity="0.45" />
      <path d="M45 47 Q50 52 55 47" stroke="#2a0e1e" strokeWidth="1.8" fill="none" strokeLinecap="round" />

      {/* Where the thread is knotted. */}
      <circle cx={knotX} cy="74" r="2.6" fill="#c1121f" />
    </svg>
  );
}
