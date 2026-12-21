import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "motion/react";
import type { Almanac } from "../data";
import { formatCount } from "../data";
import { easeInOut, heartPoint, lerpPoint, spiralPoint } from "../shapes";
import TinCan from "../TinCan";
import page from "../dhaaga.module.css";
import styles from "./HeartFinale.module.css";

/** How far round the heart each chord reaches. Small, so the middle stays open for the words. */
const CHORD_STEP = 0.13;

/**
 * The ending. A brass pin for every day we talked starts as a spiral, the
 * pins walk into the shape of a heart, and then the red thread is strung
 * between them, string-art style.
 */
export default function HeartFinale({ almanac }: { almanac: Almanac }) {
  const ref = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const morph = useTransform(scrollYProgress, [0.04, 0.38], [0, 1], { clamp: true });
  const strung = useTransform(scrollYProgress, [0.42, 0.8], [0, 1], { clamp: true });
  const wordsOpacity = useTransform(scrollYProgress, [0.78, 0.9], [0, 1]);
  const wordsY = useTransform(scrollYProgress, [0.78, 0.9], [16, 0]);
  const leadOpacity = useTransform(scrollYProgress, [0, 0.06, 0.3, 0.4], [0, 1, 1, 0]);
  const [done, setDone] = useState(false);
  useMotionValueEvent(scrollYProgress, "change", (v) => setDone(v > 0.9));

  const pins = useMemo(() => almanac.days.filter((d) => d.count > 0), [almanac.days]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx: CanvasRenderingContext2D = context;
    const n = pins.length;
    const spiral = pins.map((_, i) => spiralPoint(i, n));
    const heart = pins.map((_, i) => heartPoint(i, n));
    const step = Math.round(n * CHORD_STEP);
    let size = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const draw = () => {
      const m = reduceMotion ? 1 : easeInOut(morph.get());
      const s = reduceMotion ? 1 : strung.get();
      ctx.clearRect(0, 0, size, size);
      const scale = (size / 2) * 0.9;
      const at = (i: number) => {
        const p = lerpPoint(spiral[i], heart[i], m);
        return { x: size / 2 + p.x * scale, y: size / 2 + p.y * scale };
      };

      // The thread, strung pin to pin.
      const chords = Math.floor(s * n);
      if (chords > 0) {
        ctx.strokeStyle = "rgba(193, 18, 31, 0.72)";
        ctx.lineWidth = Math.max(1, size / 700) ;
        ctx.beginPath();
        for (let i = 0; i < chords; i++) {
          const a = at(i);
          const b = at((i + step) % n);
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
        }
        ctx.stroke();
      }

      // The pins: brass heads with a glint.
      const r = Math.max(2.6, size / 200);
      for (let i = 0; i < n; i++) {
        const p = at(i);
        ctx.fillStyle = "rgba(70, 40, 0, 0.55)";
        ctx.beginPath();
        ctx.arc(p.x + r * 0.35, p.y + r * 0.5, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#b98a2e";
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgba(255, 244, 200, 0.85)";
        ctx.beginPath();
        ctx.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      size = Math.round(rect.width * dpr);
      canvas.width = size;
      canvas.height = size;
      draw();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    const offMorph = morph.on("change", draw);
    const offStrung = strung.on("change", draw);
    return () => {
      observer.disconnect();
      offMorph();
      offStrung();
    };
  }, [pins, morph, strung, reduceMotion]);

  return (
    <section ref={ref} className={reduceMotion ? styles.sceneStatic : styles.scene} aria-labelledby="finale-title">
      <span className={page.anchor} data-thread="" style={{ left: "50%", top: "0.5%" }} />
      <div className={styles.stage}>
        <motion.p className={`${page.note} ${styles.lead}`} style={{ opacity: reduceMotion ? 0 : leadOpacity }}>
          Har pin ek din hai jab humne baat ki. Ab dekho.
        </motion.p>

        <div className={styles.heart}>
          <canvas
            ref={canvasRef}
            className={styles.canvas}
            role="img"
            aria-label={`${pins.length} pins, one for every day we talked, strung with red thread into a heart.`}
          />
          <motion.div
            className={styles.words}
            style={reduceMotion ? undefined : { opacity: wordsOpacity, y: wordsY }}
          >
            <h2 id="finale-title" className={`${page.display} ${styles.love}`}>
              I love you
            </h2>
            <p className={styles.times}>{formatCount(almanac.loveYou)} baar likha. Ek baar aur:</p>
            <p className={`${page.display} ${styles.name}`}>Bhavi</p>
          </motion.div>
        </div>

        <div className={`${styles.cans} ${done || reduceMotion ? styles.together : ""}`} aria-hidden="true">
          <TinCan name="Bhavi" color="var(--rani)" threadSide="right" content={done} className={styles.can} />
          <span className={styles.pop}>♥</span>
          <TinCan name="Aditya" color="var(--neel)" threadSide="left" content={done} className={styles.can} />
        </div>
      </div>
    </section>
  );
}
