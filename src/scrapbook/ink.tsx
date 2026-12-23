import type { CSSProperties, ReactNode } from "react";
import { sketch, type Part, type Pen } from "../anniversary/lib/rough";

/**
 * Hand-drawn marks for the scrapbook. Shapes go through the same roughjs
 * `sketch()` the anniversary page uses, so every line wobbles like pen on
 * paper. Each path gets `pathLength="1"`, which lets CSS draw it in with a
 * single dash offset whatever its real length.
 */
export function Ink({
  id,
  box,
  parts,
  pen,
  draw = false,
  className,
  style,
  children,
}: {
  /** Cache key, unique per drawing. */
  id: string;
  box: string;
  parts: Part[];
  pen?: Pen;
  /** Draw the strokes in, one after another, when the piece appears. */
  draw?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const marks = sketch(`scrapbook:${id}`, box, parts, pen);
  return (
    <svg
      viewBox={box}
      className={className}
      style={style}
      overflow="visible"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-draw={draw ? "true" : undefined}
    >
      {marks.map((m, i) => (
        <path
          key={i}
          d={m.d}
          stroke={m.stroke}
          strokeWidth={m.strokeWidth}
          fill={m.fill}
          opacity={m.opacity}
          pathLength={1}
          style={{ "--i": i } as CSSProperties}
        />
      ))}
      {children}
    </svg>
  );
}
