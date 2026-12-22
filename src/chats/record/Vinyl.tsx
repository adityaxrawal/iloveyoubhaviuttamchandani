import { useEffect, useRef } from "react";
import type { MotionValue } from "motion/react";
import { motion } from "motion/react";
import type { Day } from "./data";
import { GROOVE_INNER, GROOVE_OUTER, GROOVE_TURNS, groovePoint } from "./groove";
import styles from "./Vinyl.module.css";

interface VinylProps {
  days: Day[];
  /** Spin, in degrees. */
  angle: MotionValue<number>;
  label: string;
  className?: string;
}

/**
 * The record. Its groove is the year: one turn of the spiral is about forty
 * days, and the groove shines brighter on the days we talked more. The label
 * is printed with the album's name. The light on it stays still while the
 * record turns underneath, the way a real record catches a lamp.
 */
export default function Vinyl({ days, angle, label, className }: VinylProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx: CanvasRenderingContext2D = context;
    const max = Math.max(...days.map((d) => d.count));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const draw = () => {
      const size = Math.round(canvas.getBoundingClientRect().width * dpr);
      if (!size) return;
      canvas.width = size;
      canvas.height = size;
      const c = size / 2;
      const R = c * 0.985;
      ctx.clearRect(0, 0, size, size);

      // The disc.
      const disc = ctx.createRadialGradient(c, c, R * 0.3, c, c, R);
      disc.addColorStop(0, "#1b1618");
      disc.addColorStop(0.92, "#0e0b0c");
      disc.addColorStop(1, "#050404");
      ctx.fillStyle = disc;
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.fill();

      // Fine microgrooves all over, for the texture of real vinyl.
      ctx.lineWidth = Math.max(0.5, size / 2400);
      for (let r = R * GROOVE_INNER * 0.96; r < R * 0.985; r += Math.max(1.2, size / 900)) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.012 + Math.random() * 0.018})`;
        ctx.beginPath();
        ctx.arc(c, c, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // The year's groove, day by day.
      const spacing = ((GROOVE_OUTER - GROOVE_INNER) * R) / GROOVE_TURNS;
      ctx.lineCap = "round";
      ctx.lineWidth = spacing * 0.42;
      const n = days.length;
      for (let i = 0; i < n; i++) {
        const day = days[i];
        if (day.count === 0) continue;
        const v = Math.sqrt(day.count / max);
        const busiest = day.count === max;
        ctx.strokeStyle = busiest
          ? "rgba(241, 207, 142, 0.95)"
          : day.inStreak
            ? `rgba(240, 200, 170, ${0.1 + v * 0.42})`
            : `rgba(255, 236, 225, ${0.06 + v * 0.32})`;
        ctx.beginPath();
        const steps = 8;
        for (let s = 0; s <= steps; s++) {
          const p = groovePoint((i + s / steps) / n);
          const x = c + p.x * R;
          const y = c + p.y * R;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Lead-in and run-out grooves.
      ctx.lineWidth = Math.max(1, size / 700);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      for (const r of [R * 0.965, R * GROOVE_INNER * 0.94]) {
        ctx.beginPath();
        ctx.arc(c, c, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // The label.
      const L = R * GROOVE_INNER * 0.86;
      const paper = ctx.createRadialGradient(c - L * 0.3, c - L * 0.3, L * 0.1, c, c, L);
      paper.addColorStop(0, "#c81b30");
      paper.addColorStop(1, "#7a0b18");
      ctx.fillStyle = paper;
      ctx.beginPath();
      ctx.arc(c, c, L, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(217, 168, 91, 0.85)";
      ctx.lineWidth = Math.max(1, size / 500);
      ctx.beginPath();
      ctx.arc(c, c, L * 0.92, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = "#f1cf8e";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `${Math.round(L * 0.24)}px Gloock, Georgia, serif`;
      ctx.fillText("Tuned to You", c, c - L * 0.42);
      ctx.font = `600 ${Math.round(L * 0.11)}px Syne, system-ui, sans-serif`;
      ctx.fillStyle = "rgba(243, 230, 211, 0.85)";
      ctx.fillText("Aditya & Bhavi", c, c + L * 0.4);
      ctx.fillText("Side A", c, c + L * 0.6);

      // Spindle hole.
      ctx.fillStyle = "#e9dcc8";
      ctx.beginPath();
      ctx.arc(c, c, R * 0.022, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2a1a1d";
      ctx.beginPath();
      ctx.arc(c, c, R * 0.012, 0, Math.PI * 2);
      ctx.fill();
    };

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
    void document.fonts?.ready.then(draw);
    return () => observer.disconnect();
  }, [days]);

  return (
    <div className={`${styles.vinyl} ${className ?? ""}`} role="img" aria-label={label}>
      <motion.canvas ref={canvasRef} className={styles.disc} style={{ rotate: angle }} />
      <div className={styles.sheen} aria-hidden="true" />
    </div>
  );
}

