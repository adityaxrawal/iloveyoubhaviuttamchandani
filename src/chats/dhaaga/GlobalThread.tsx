import { useEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { useReducedMotion } from "motion/react";
import styles from "./GlobalThread.module.css";

interface Point {
  x: number;
  y: number;
}

/** Where, down the screen, the needle sits while you read. */
const NEEDLE_AT = 0.62;

/**
 * A smooth curve through every anchor (Catmull-Rom, so there are no kinks
 * where the thread passes a scene). Long drops get a gentle wave, so the
 * thread never hangs dead straight down the margin.
 */
function buildPath(anchors: Point[], width: number): string {
  if (anchors.length === 0) return "";
  const points: Point[] = [anchors[0]];
  for (let i = 1; i < anchors.length; i++) {
    const a = anchors[i - 1];
    const b = anchors[i];
    const dy = b.y - a.y;
    if (dy > 500) {
      const waves = Math.floor(dy / 500);
      for (let k = 1; k <= waves; k++) {
        const t = k / (waves + 1);
        const side = k % 2 === 0 ? 1 : -1;
        points.push({ x: a.x + (b.x - a.x) * t + side * width * 0.025, y: a.y + dy * t });
      }
    }
    points.push(b);
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * The one red thread that runs the length of the page, pulled through every
 * scene. A needle leads it: the thread is sewn only as far as you have read.
 */
export default function GlobalThread({ container }: { container: RefObject<HTMLElement | null> }) {
  const reduceMotion = useReducedMotion();
  const pathRef = useRef<SVGPathElement>(null);
  const shadowRef = useRef<SVGPathElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const [layout, setLayout] = useState({ d: "", width: 0, height: 0 });

  // Measure the anchors whenever the page changes size.
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = root.getBoundingClientRect();
        const anchors = Array.from(root.querySelectorAll<HTMLElement>("[data-thread]"));
        const points = anchors.map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left - box.left, y: r.top - box.top };
        });
        setLayout({ d: buildPath(points, box.width), width: box.width, height: root.scrollHeight });
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    void document.fonts?.ready.then(measure);
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [container]);

  // Sew the thread down to the reader's place on every scroll.
  useEffect(() => {
    const path = pathRef.current;
    const shadow = shadowRef.current;
    const needle = needleRef.current;
    const root = container.current;
    if (!path || !shadow || !needle || !root || !layout.d) return;

    const total = path.getTotalLength();
    // The furthest point down the page reached by each stretch of thread.
    const STEP = 6;
    const reach: number[] = [];
    let deepest = -Infinity;
    for (let s = 0; s <= total; s += STEP) {
      deepest = Math.max(deepest, path.getPointAtLength(s).y);
      reach.push(deepest);
    }
    for (const el of [path, shadow]) {
      el.style.strokeDasharray = `${total} ${total}`;
    }

    let frame = 0;
    const update = () => {
      const top = root.getBoundingClientRect().top;
      const target = -top + window.innerHeight * NEEDLE_AT;
      let lo = 0;
      let hi = reach.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (reach[mid] <= target) lo = mid;
        else hi = mid - 1;
      }
      const drawn = reduceMotion ? total : Math.min(total, lo * STEP);
      const offset = `${total - drawn}`;
      path.style.strokeDashoffset = offset;
      shadow.style.strokeDashoffset = offset;

      const tip = path.getPointAtLength(drawn);
      const back = path.getPointAtLength(Math.max(0, drawn - 4));
      const angle = (Math.atan2(tip.y - back.y, tip.x - back.x) * 180) / Math.PI;
      needle.setAttribute("transform", `translate(${tip.x.toFixed(1)} ${tip.y.toFixed(1)}) rotate(${angle.toFixed(1)})`);
      needle.style.opacity = drawn <= 0 || drawn >= total - 1 ? "0" : "1";
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [layout, container, reduceMotion]);

  return (
    <svg
      className={styles.layer}
      width={layout.width}
      height={layout.height}
      viewBox={`0 0 ${layout.width || 1} ${layout.height || 1}`}
      aria-hidden="true"
    >
      <path ref={shadowRef} d={layout.d} className={styles.shadow} />
      <path ref={pathRef} d={layout.d} className={styles.thread} />
      <g ref={needleRef} className={styles.needle}>
        {/* Eye at the thread, point leading the way. */}
        <path d="M -4 -2.2 Q -6 0 -4 2.2 L 40 0.9 L 50 0 L 40 -0.9 Z" className={styles.steel} />
        <ellipse cx="0.5" cy="0" rx="3" ry="0.9" className={styles.eye} />
      </g>
    </svg>
  );
}
