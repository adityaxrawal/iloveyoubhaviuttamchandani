import { useEffect, useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import styles from "./NightSky.module.css";

interface BackgroundStar {
  x: number;
  y: number;
  r: number;
  depth: number;
  phase: number;
  speed: number;
  warm: boolean;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  ttl: number;
}

/** Deterministic random numbers, so the sky looks the same on every visit. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeStars(width: number, height: number): BackgroundStar[] {
  const rand = seeded(20250803);
  const count = Math.round(Math.min(420, (width * height) / 3600));
  return Array.from({ length: count }, () => {
    const depth = rand();
    return {
      x: rand() * width,
      y: rand() * height,
      r: 0.3 + depth * depth * 1.3,
      depth,
      phase: rand() * Math.PI * 2,
      speed: 0.4 + rand() * 1.4,
      warm: rand() < 0.18,
    };
  });
}

/**
 * The sky behind the whole page: distant twinkling stars that drift at
 * different depths as you scroll, the odd shooting star, slow nebula
 * light, and a night that deepens from dusk and ends near dawn.
 */
export default function NightSky() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const duskOpacity = useTransform(scrollYProgress, [0, 0.22], [1, 0]);
  const dawnOpacity = useTransform(scrollYProgress, [0.78, 1], [0, 1]);
  const roseOpacity = useTransform(scrollYProgress, [0.35, 0.6, 0.85], [0.15, 0.45, 0.25]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const ctx: CanvasRenderingContext2D = context;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let stars: BackgroundStar[] = [];
    const shooting: ShootingStar[] = [];
    let nextShot = 2500;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = makeStars(width, height);
    };

    const draw = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      ctx.clearRect(0, 0, width, height);
      const scroll = window.scrollY;

      for (const star of stars) {
        // Nearer stars drift further as the page scrolls, which gives depth.
        const y = (((star.y - scroll * (0.02 + star.depth * 0.08)) % height) + height) % height;
        const twinkle = reduceMotion ? 0.8 : 0.55 + 0.45 * Math.sin(now * 0.001 * star.speed + star.phase);
        const alpha = (0.25 + star.depth * 0.6) * twinkle;
        ctx.fillStyle = star.warm ? `rgba(255, 214, 170, ${alpha})` : `rgba(235, 232, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(star.x, y, star.r, 0, Math.PI * 2);
        ctx.fill();
        if (star.r > 1.1 && twinkle > 0.85) {
          // A faint cross of light on the brightest moments.
          ctx.strokeStyle = `rgba(255, 245, 230, ${alpha * 0.35})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(star.x - star.r * 4, y);
          ctx.lineTo(star.x + star.r * 4, y);
          ctx.moveTo(star.x, y - star.r * 4);
          ctx.lineTo(star.x, y + star.r * 4);
          ctx.stroke();
        }
      }

      if (!reduceMotion) {
        nextShot -= dt;
        if (nextShot <= 0) {
          const fromLeft = Math.random() < 0.5;
          const speed = 0.9 + Math.random() * 0.6;
          shooting.push({
            x: fromLeft ? Math.random() * width * 0.5 : width * (0.5 + Math.random() * 0.5),
            y: Math.random() * height * 0.45,
            vx: (fromLeft ? 1 : -1) * speed,
            vy: speed * 0.45,
            life: 0,
            ttl: 900 + Math.random() * 500,
          });
          nextShot = 4500 + Math.random() * 6000;
        }

        for (let i = shooting.length - 1; i >= 0; i--) {
          const s = shooting[i];
          s.life += dt;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          const t = s.life / s.ttl;
          if (t >= 1) {
            shooting.splice(i, 1);
            continue;
          }
          const fade = Math.sin(t * Math.PI);
          const tailX = s.x - s.vx * 140;
          const tailY = s.y - s.vy * 140;
          const gradient = ctx.createLinearGradient(s.x, s.y, tailX, tailY);
          gradient.addColorStop(0, `rgba(255, 248, 235, ${0.9 * fade})`);
          gradient.addColorStop(1, "rgba(255, 248, 235, 0)");
          ctx.strokeStyle = gradient;
          ctx.lineWidth = 1.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(s.x, s.y);
          ctx.lineTo(tailX, tailY);
          ctx.stroke();
        }
      }

      if (!reduceMotion) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      frame = requestAnimationFrame(draw);
    };
    const onVisibility = () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else start();
    };
    const onScroll = () => {
      // With motion reduced there is no loop, so redraw for the drift.
      if (reduceMotion) requestAnimationFrame(draw);
    };

    resize();
    start();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reduceMotion]);

  return (
    <div className={styles.sky} aria-hidden="true">
      <div className={styles.midnight} />
      <motion.div className={styles.dusk} style={{ opacity: duskOpacity }} />
      <motion.div className={styles.dawn} style={{ opacity: dawnOpacity }} />
      <div className={styles.nebula}>
        <motion.span className={styles.cloudRose} style={{ opacity: roseOpacity }} />
        <span className={styles.cloudViolet} />
        <span className={styles.cloudTeal} />
      </div>
      <canvas ref={canvasRef} className={styles.stars} />
      <div className={styles.grain} />
      <div className={styles.vignette} />
    </div>
  );
}
