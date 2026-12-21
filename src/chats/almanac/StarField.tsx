import { useEffect, useMemo, useRef, useState } from "react";
import { animate, useReducedMotion, type MotionValue } from "motion/react";
import type { Day } from "./data";
import { formatCount, shortDate } from "./data";
import { easeInOut, heartPoint, lerpPoint, spiralPoint } from "./starPositions";
import styles from "./StarField.module.css";

interface StarFieldProps {
  days: Day[];
  /** 0 = spiral of days, 1 = heart. A motion value lets scroll drive it. */
  morph?: MotionValue<number>;
  /** Fade the stars in along the spiral, in date order, once on mount. */
  revealOnMount?: boolean;
  /** Day to mark with a gold halo. */
  highlight?: string;
  /** Allow hovering or tapping a star to see its day. */
  interactive?: boolean;
  label: string;
  className?: string;
}

interface Star {
  day: Day;
  spiral: { x: number; y: number };
  heart: { x: number; y: number };
  /** 0–1, from the day's message count. */
  glow: number;
}

const STARLIGHT = "244, 236, 216";
const GOLD = "212, 175, 106";

/**
 * Draws one star per day that had messages, on a canvas. The same stars
 * can sit in a spiral (the year, from the centre out) or form a heart.
 */
export default function StarField({
  days,
  morph,
  revealOnMount = false,
  highlight,
  interactive = false,
  label,
  className,
}: StarFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState<{ star: Star; x: number; y: number } | null>(null);

  const stars = useMemo<Star[]>(() => {
    const lit = days.filter((d) => d.count > 0);
    const max = Math.max(...lit.map((d) => d.count));
    return lit.map((day, i) => ({
      day,
      spiral: spiralPoint(day.index, days.length),
      heart: heartPoint(i, lit.length),
      glow: Math.sqrt(day.count / max),
    }));
  }, [days]);

  // Everything the draw loop reads lives in refs, so scrolling and the
  // reveal repaint the canvas without re-rendering React.
  const state = useRef({ reveal: revealOnMount ? 0 : 1, morph: morph?.get() ?? 0, hovered: -1 });
  const drawRef = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const context: CanvasRenderingContext2D = ctx;

    let frame = 0;
    const draw = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const { width, height } = canvas;
        const dpr = window.devicePixelRatio || 1;
        const scale = Math.min(width, height) / 2 - 18 * dpr;
        const cx = width / 2;
        const cy = height / 2;
        const m = easeInOut(state.current.morph);
        const unit = Math.min(width, height) / 700;

        context.clearRect(0, 0, width, height);
        stars.forEach((star, i) => {
          const t = i / stars.length;
          const visible = Math.min(1, Math.max(0, (state.current.reveal - t) * 12));
          if (visible <= 0) return;

          const p = lerpPoint(star.spiral, star.heart, m);
          const x = cx + p.x * scale;
          const y = cy + p.y * scale;
          const isHighlight = star.day.date === highlight && m < 0.5;
          const r = (isHighlight ? 5 : 0.7 + star.glow * 3.2) * unit * dpr;
          const alpha = (0.28 + star.glow * 0.72) * visible;
          const isHovered = i === state.current.hovered;
          const color = isHighlight ? GOLD : STARLIGHT;

          if (star.glow > 0.45 || isHighlight) {
            const halo = context.createRadialGradient(x, y, 0, x, y, r * 5);
            halo.addColorStop(0, `rgba(${color}, ${0.35 * alpha})`);
            halo.addColorStop(1, `rgba(${color}, 0)`);
            context.fillStyle = halo;
            context.beginPath();
            context.arc(x, y, r * 5, 0, Math.PI * 2);
            context.fill();
          }

          context.fillStyle = `rgba(${color}, ${alpha})`;
          context.beginPath();
          context.arc(x, y, r, 0, Math.PI * 2);
          context.fill();

          if (isHovered || isHighlight) {
            context.strokeStyle = `rgba(${GOLD}, ${isHovered ? 0.9 : 0.6})`;
            context.lineWidth = dpr;
            context.beginPath();
            context.arc(x, y, r + 5 * dpr, 0, Math.PI * 2);
            context.stroke();
          }
        });
      });
    };
    drawRef.current = draw;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = wrap.getBoundingClientRect();
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);
    resize();

    const unsubscribe = morph?.on("change", (v) => {
      state.current.morph = v;
      draw();
    });

    let stopReveal: (() => void) | undefined;
    if (revealOnMount) {
      if (reduceMotion) {
        state.current.reveal = 1;
      } else {
        const controls = animate(0, 1.1, {
          duration: 3.2,
          ease: [0.25, 0.1, 0.25, 1],
          onUpdate: (v) => {
            state.current.reveal = v;
            draw();
          },
        });
        stopReveal = () => controls.stop();
      }
    }

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      unsubscribe?.();
      stopReveal?.();
    };
  }, [stars, morph, revealOnMount, reduceMotion, highlight]);

  const pick = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width, rect.height) / 2 - 18;
    const m = easeInOut(state.current.morph);
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let best = -1;
    let bestDist = 14 * 14;
    stars.forEach((star, i) => {
      const p = lerpPoint(star.spiral, star.heart, m);
      const dx = rect.width / 2 + p.x * scale - px;
      const dy = rect.height / 2 + p.y * scale - py;
      const d = dx * dx + dy * dy;
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    state.current.hovered = best;
    drawRef.current();
    if (best < 0) {
      setHovered(null);
      return;
    }
    const p = lerpPoint(stars[best].spiral, stars[best].heart, m);
    setHovered({ star: stars[best], x: rect.width / 2 + p.x * scale, y: rect.height / 2 + p.y * scale });
  };

  const clear = () => {
    state.current.hovered = -1;
    drawRef.current();
    setHovered(null);
  };

  return (
    <div ref={wrapRef} className={`${styles.field} ${className ?? ""}`}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        role="img"
        aria-label={label}
        onPointerMove={interactive ? (e) => pick(e.clientX, e.clientY) : undefined}
        onPointerDown={interactive ? (e) => pick(e.clientX, e.clientY) : undefined}
        onPointerLeave={interactive ? clear : undefined}
      />
      {hovered && (
        <div
          className={styles.tooltip}
          style={{ left: hovered.x, top: hovered.y }}
          role="status"
        >
          <span className={styles.tooltipDate}>{shortDate(hovered.star.day.date)}</span>
          <span>
            {formatCount(hovered.star.day.count)} {hovered.star.day.count === 1 ? "message" : "messages"}
          </span>
        </div>
      )}
    </div>
  );
}
