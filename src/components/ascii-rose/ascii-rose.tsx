import { useEffect, useRef, useState, type FC } from "react";
import roseSrc from "./rose-source.png";
import {
  DEFAULT_RAMP,
  imageToAscii,
  type AsciiCell,
  type RGB,
} from "./ascii-convert";
import "./ascii-rose.css";

type Theme = "night" | "paper";

// The original pixel rose sits on this cream; it marks what isn't the rose.
const SOURCE_BACKGROUND: RGB = [249, 235, 209];
const FONT_STACK =
  '"SF Mono", ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace';
const LINE_RATIO = 1.12; // line height as a share of font size
const SCRAMBLE = "!<>-_\\/[]{}=+*^?#%&@$01";

interface LiveCell extends AsciiCell {
  color: string;
  glow: string;
  appearAt: number;
  settleAt: number;
  scrambleUntil: number;
  shown: string;
  nextSwap: number;
}

const randomGlyph = () => SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h * 60, s, l];
}

const hsl = (h: number, s: number, l: number) =>
  `hsl(${h.toFixed(0)} ${(s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}%)`;

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

function colorsFor(cell: AsciiCell, theme: Theme): [string, string] {
  const [h, s, l] = rgbToHsl(cell.r, cell.g, cell.b);
  if (theme === "night") {
    // Keep each colour's hue but brighten and saturate it, so dark reds and
    // greens glow on black instead of turning muddy.
    const sat = clamp(s * 1.5, 0, 0.95);
    const light = clamp(l * 1.15 + 0.12, 0.5, 0.82);
    return [hsl(h, sat, light), hsl(h, clamp(sat + 0.1, 0, 1), clamp(light + 0.14, 0, 0.94))];
  }
  // Paper: ink a little deeper than the source so it reads on the cream.
  const sat = clamp(s * 1.15, 0, 0.9);
  const light = clamp(l * 0.8, 0.18, 0.45);
  return [hsl(h, sat, light), hsl(h, sat, clamp(light - 0.12, 0.1, 1))];
}

function loadPixels(src: string): Promise<ImageData> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return reject(new Error("no 2d context"));
      ctx.drawImage(img, 0, 0);
      resolve(ctx.getImageData(0, 0, c.width, c.height));
    };
    img.onerror = () => reject(new Error("rose image failed to load"));
    img.src = src;
  });
}

const AsciiRose: FC = () => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<Theme>("night");
  const [pixels, setPixels] = useState<ImageData | null>(null);

  useEffect(() => {
    let alive = true;
    loadPixels(roseSrc)
      .then((p) => {
        if (alive) setPixels(p);
      })
      .catch((err) => console.error(err));
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!pixels || !stage || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cells: LiveCell[] = [];
    let cols = 0;
    let rows = 0;
    let charW = 0;
    let lineH = 0;
    let fontSize = 0;
    let raf = 0;
    let lastShimmer = 0;
    let dirty = true;
    const pointer = { x: -1e9, y: -1e9, active: false };

    const layout = () => {
      const rect = stage.getBoundingClientRect();
      // Fewer, bigger characters on a phone so each one stays readable.
      cols = Math.round(Math.min(78, Math.max(50, rect.width / 12)));

      ctx.font = `600 100px ${FONT_STACK}`;
      const charRatio = ctx.measureText("M").width / 100;
      const cellAspect = LINE_RATIO / charRatio;

      const grid = imageToAscii(pixels.data, pixels.width, pixels.height, {
        cols,
        cellAspect,
        background: SOURCE_BACKGROUND,
        backgroundTolerance: 28,
        coverage: 0.35,
        ramp: DEFAULT_RAMP,
        edgeThreshold: 150,
        edgeAgreement: 0.5,
        gamma: 0.9,
        densityFloor: theme === "night" ? 0.35 : 0.3,
        invert: theme === "paper",
      });
      rows = grid.rows;

      fontSize = Math.min(
        rect.width / (cols * charRatio),
        rect.height / (rows * LINE_RATIO),
      );
      charW = fontSize * charRatio;
      lineH = fontSize * LINE_RATIO;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = cols * charW;
      const cssH = rows * lineH;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // The rose grows from the bottom of the stem up into the bloom.
      const start = performance.now() + 150;
      cells = grid.cells.map((c) => {
        const [color, glow] = colorsFor(c, theme);
        const rise = (1 - c.row / rows) * 1500;
        const settleAt = reduceMotion
          ? 0
          : start + rise + Math.random() * 450 + 250;
        return {
          ...c,
          color,
          glow,
          appearAt: reduceMotion ? 0 : settleAt - 420,
          settleAt,
          scrambleUntil: 0,
          shown: reduceMotion ? c.ch : randomGlyph(),
          nextSwap: 0,
        };
      });
      dirty = true;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, cols * charW, rows * lineH);
      ctx.font = `600 ${fontSize}px ${FONT_STACK}`;
      ctx.textBaseline = "top";
      let busy = false;

      for (const c of cells) {
        if (now < c.appearAt) {
          busy = true;
          continue;
        }
        const settling = now < c.settleAt;
        const scrambling = now < c.scrambleUntil;
        if (settling || scrambling) {
          busy = true;
          if (now >= c.nextSwap) {
            c.shown = randomGlyph();
            c.nextSwap = now + 45 + Math.random() * 60;
          }
        } else {
          c.shown = c.ch;
        }

        if (settling) {
          ctx.globalAlpha = Math.min(1, (now - c.appearAt) / 420);
        }
        ctx.fillStyle = scrambling || settling ? c.glow : c.color;
        ctx.fillText(c.shown, c.col * charW, c.row * lineH);
        ctx.globalAlpha = 1;
      }
      return busy;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (reduceMotion) {
        if (dirty) {
          draw(now);
          dirty = false;
        }
        return;
      }

      // Characters near the pointer come loose and settle again.
      if (pointer.active) {
        const radius = 5.5;
        for (const c of cells) {
          const dx = c.col - pointer.x;
          const dy = (c.row - pointer.y) * (lineH / charW);
          if (dx * dx + dy * dy < radius * radius) {
            c.scrambleUntil = Math.max(
              c.scrambleUntil,
              now + 220 + Math.random() * 260,
            );
            dirty = true;
          }
        }
      }

      // A few characters flicker now and then, so the rose never sits still.
      if (now - lastShimmer > 110 && cells.length) {
        lastShimmer = now;
        const n = Math.max(1, Math.round(cells.length * 0.004));
        for (let i = 0; i < n; i++) {
          const c = cells[(Math.random() * cells.length) | 0];
          c.scrambleUntil = Math.max(c.scrambleUntil, now + 140);
        }
        dirty = true;
      }

      if (dirty) dirty = draw(now);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - r.left) / charW;
      pointer.y = (e.clientY - r.top) / lineH;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    layout();
    raf = requestAnimationFrame(tick);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(layout, 150);
    });
    ro.observe(stage);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointercancel", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
    };
  }, [pixels, theme]);

  return (
    <main className={`ascii-rose ascii-rose--${theme}`}>
      <button
        type="button"
        className="ascii-rose__toggle"
        onClick={() => setTheme((t) => (t === "night" ? "paper" : "night"))}
        aria-label={`Switch to ${theme === "night" ? "paper" : "night"} look`}
      >
        {theme === "night" ? "paper" : "night"}
      </button>
      <div ref={stageRef} className="ascii-rose__stage">
        <canvas
          ref={canvasRef}
          className="ascii-rose__canvas"
          role="img"
          aria-label="A red rose with two leaves, drawn in coloured ASCII characters"
        />
      </div>
    </main>
  );
};

export default AsciiRose;
