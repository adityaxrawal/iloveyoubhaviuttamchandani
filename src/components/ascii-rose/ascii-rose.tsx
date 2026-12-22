import { useEffect, useRef, useState, type FC } from "react";
import roseSrc from "./rose-source.png";
import {
  SAMPLE_COLS,
  SAMPLE_ROWS,
  imageToAscii,
  normaliseGlyphs,
  type AsciiCell,
  type Glyph,
  type RGB,
} from "./ascii-convert";
import "./ascii-rose.css";

export type AsciiRoseTheme = "night" | "paper";

export interface AsciiRoseProps {
  /** Which look to start in. */
  initialTheme?: AsciiRoseTheme;
  /** Show the night / paper switch in the corner. */
  showThemeToggle?: boolean;
}

// The original pixel rose sits on this cream; it marks what isn't the rose.
const SOURCE_BACKGROUND: RGB = [249, 235, 209];
const FONT_STACK =
  '"SF Mono", ui-monospace, Menlo, Consolas, "DejaVu Sans Mono", "Liberation Mono", monospace';
const FONT_WEIGHT = 600;
const LINE_RATIO = 1.12; // line height as a share of font size
/** Light to dense, for evenly filled cells. */
const RAMP = ".:-=+*cox%#&@";
/** Characters an outline cell may use, picked by shape. */
const OUTLINE_CHARS = ".,:;'\"`^~-_=+*<>!?/\\|()[]{}ivxzcoaeslt1jfr";
const SCRAMBLE = "!<>-_\\/[]{}=+*^?#%&@$01";

interface LiveCell extends AsciiCell {
  color: string;
  glow: string;
  alpha: number;
  appearAt: number;
  settleAt: number;
  scrambleUntil: number;
  /** Bright moment for a highlight that twinkles. */
  flashUntil: number;
  shown: string;
  nextSwap: number;
}

interface Mote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ch: string;
  size: number;
  phase: number;
  speed: number;
  hue: number;
}

const randomGlyph = () => SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0];

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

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

const hsl = (h: number, s: number, l: number, a = 1) =>
  `hsl(${h.toFixed(0)} ${(s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}% / ${a})`;

/** Ink colour, hover colour and opacity for one character. */
function inkFor(
  cell: AsciiCell,
  theme: AsciiRoseTheme,
): { color: string; glow: string; alpha: number } {
  const [h, s, l] = rgbToHsl(cell.r, cell.g, cell.b);
  if (theme === "night") {
    // Keep each colour's hue but brighten and saturate it, so dark reds and
    // greens glow on black instead of turning muddy. Brighter parts of the
    // picture get a little lighter still, which keeps the shading.
    const sat = clamp(s * 1.5, 0, 0.95);
    const light = clamp(l * 1.1 + 0.1 + cell.level * 0.1, 0.48, 0.86);
    return {
      color: hsl(h, sat, light),
      glow: hsl(h, clamp(sat + 0.1, 0, 1), clamp(light + 0.16, 0, 0.95)),
      alpha: 0.72 + cell.level * 0.28,
    };
  }
  // Paper: ink a little deeper than the source, pressed unevenly like print.
  const sat = clamp(s * 1.15, 0, 0.9);
  const light = clamp(l * 0.78, 0.16, 0.44);
  return {
    color: hsl(h, sat, light),
    glow: hsl(h, sat, clamp(light - 0.12, 0.08, 1)),
    alpha: 0.74 + Math.random() * 0.26,
  };
}

/** Where each character's ink sits, measured in the font that draws it. */
function measureGlyphs(
  chars: string,
  font: (px: number) => string,
  charRatio: number,
): Glyph[] {
  const px = 48;
  const w = Math.max(2, Math.round(px * charRatio));
  const h = Math.max(3, Math.round(px * LINE_RATIO));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  ctx.font = font(px);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#fff";
  const raw: Glyph[] = [];
  for (const ch of chars) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillText(ch, 0, 0);
    const { data } = ctx.getImageData(0, 0, w, h);
    const shape: number[] = [];
    for (let sy = 0; sy < SAMPLE_ROWS; sy++) {
      for (let sx = 0; sx < SAMPLE_COLS; sx++) {
        const x0 = Math.floor((sx * w) / SAMPLE_COLS);
        const x1 = Math.floor(((sx + 1) * w) / SAMPLE_COLS);
        const y0 = Math.floor((sy * h) / SAMPLE_ROWS);
        const y1 = Math.floor(((sy + 1) * h) / SAMPLE_ROWS);
        let sum = 0;
        let n = 0;
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            sum += data[(y * w + x) * 4 + 3];
            n++;
          }
        }
        shape.push(n ? sum / n / 255 : 0);
      }
    }
    raw.push({ ch, shape });
  }
  return normaliseGlyphs(raw);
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

const AsciiRose: FC<AsciiRoseProps> = ({
  initialTheme = "night",
  showThemeToggle = true,
}) => {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ambientRef = useRef<HTMLCanvasElement>(null);
  const [theme, setTheme] = useState<AsciiRoseTheme>(initialTheme);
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
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ambient = ambientRef.current;
    if (!pixels || !root || !stage || !canvas || !ambient) return;
    const ctx = canvas.getContext("2d");
    const actx = ambient.getContext("2d");
    if (!ctx || !actx) return;

    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = (px: number) => `${FONT_WEIGHT} ${px}px ${FONT_STACK}`;
    let cells: LiveCell[] = [];
    let highlights: LiveCell[] = [];
    let motes: Mote[] = [];
    let glyphs: Glyph[] = [];
    let cols = 0;
    let rows = 0;
    let charW = 0;
    let lineH = 0;
    let fontSize = 0;
    let ambientW = 0;
    let ambientH = 0;
    let raf = 0;
    let lastShimmer = 0;
    let lastFrame = performance.now();
    let dirty = true;
    const pointer = { x: -1e9, y: -1e9, active: false };

    const makeMote = (anywhere: boolean): Mote => {
      const night = theme === "night";
      return {
        x: Math.random() * ambientW,
        y: anywhere
          ? Math.random() * ambientH
          : night
            ? ambientH + 10
            : -10,
        // Night: embers drift up. Paper: petals fall and sway.
        vx: (Math.random() - 0.5) * (night ? 6 : 14),
        vy: night ? -(6 + Math.random() * 14) : 10 + Math.random() * 16,
        ch: night
          ? ".'`*+"[(Math.random() * 5) | 0]
          : "*'.,~"[(Math.random() * 5) | 0],
        size: 9 + Math.random() * 7,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.2,
        hue: Math.random() < 0.7 ? 352 : 330,
      };
    };

    const layout = () => {
      const rect = stage.getBoundingClientRect();
      // Fewer, bigger characters on a phone so each one stays readable.
      cols = Math.round(clamp(rect.width / 9.5, 60, 96));

      ctx.font = font(100);
      const charRatio = ctx.measureText("M").width / 100;
      const cellAspect = LINE_RATIO / charRatio;
      if (!glyphs.length) glyphs = measureGlyphs(OUTLINE_CHARS, font, charRatio);

      const night = theme === "night";
      const grid = imageToAscii(pixels.data, pixels.width, pixels.height, {
        cols,
        cellAspect,
        background: SOURCE_BACKGROUND,
        backgroundTolerance: 28,
        coverage: 0.3,
        glyphs,
        inkFloor: night ? 0.3 : 0.2,
        inkMax: 1,
        invert: !night,
        gamma: night ? 0.9 : 1,
        sharpen: 1.6,
        ramp: RAMP,
        outlineCoverage: 0.85,
        localContrast: 1,
        edgeThreshold: 150,
        edgeAgreement: 0.5,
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

      const rootRect = root.getBoundingClientRect();
      ambientW = rootRect.width;
      ambientH = rootRect.height;
      ambient.width = Math.round(ambientW * dpr);
      ambient.height = Math.round(ambientH * dpr);
      ambient.style.width = `${ambientW}px`;
      ambient.style.height = `${ambientH}px`;
      actx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const moteCount = reduceMotion
        ? 0
        : Math.round(clamp((ambientW * ambientH) / 38000, 14, 46));
      motes = Array.from({ length: moteCount }, () => makeMote(true));

      // The rose grows from the bottom of the stem up into the bloom.
      const start = performance.now() + 150;
      cells = grid.cells.map((c) => {
        const ink = inkFor(c, theme);
        const rise = (1 - c.row / rows) * 1600;
        const settleAt = reduceMotion
          ? 0
          : start + rise + Math.random() * 450 + 250;
        return {
          ...c,
          ...ink,
          appearAt: reduceMotion ? 0 : settleAt - 420,
          settleAt,
          scrambleUntil: 0,
          flashUntil: 0,
          shown: reduceMotion ? c.ch : randomGlyph(),
          nextSwap: 0,
        };
      });
      // The brightest parts of the bloom twinkle now and then.
      highlights = cells.filter((c) => c.family === 0 && c.level > 0.82);
      dirty = true;
    };

    const draw = (now: number) => {
      ctx.clearRect(0, 0, cols * charW, rows * lineH);
      ctx.font = font(fontSize);
      ctx.textBaseline = "top";
      let busy = false;

      for (const c of cells) {
        if (now < c.appearAt) {
          busy = true;
          continue;
        }
        const settling = now < c.settleAt;
        const scrambling = now < c.scrambleUntil;
        const flashing = now < c.flashUntil;
        if (settling || scrambling) {
          busy = true;
          if (now >= c.nextSwap) {
            c.shown = randomGlyph();
            c.nextSwap = now + 45 + Math.random() * 60;
          }
        } else {
          c.shown = c.ch;
        }
        if (flashing) busy = true;

        let alpha = c.alpha;
        if (settling) alpha *= Math.min(1, (now - c.appearAt) / 420);
        ctx.globalAlpha = flashing ? 1 : alpha;
        ctx.fillStyle = scrambling || settling || flashing ? c.glow : c.color;
        ctx.fillText(c.shown, c.col * charW, c.row * lineH);
      }
      ctx.globalAlpha = 1;
      return busy;
    };

    const drawAmbient = (now: number, dt: number) => {
      actx.clearRect(0, 0, ambientW, ambientH);
      if (!motes.length) return;
      const night = theme === "night";
      actx.textBaseline = "middle";
      actx.textAlign = "center";
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        const sway = Math.sin(now / 1000 * m.speed + m.phase);
        m.x += (m.vx + sway * (night ? 4 : 12)) * dt;
        m.y += m.vy * dt;
        if (m.y < -20 || m.y > ambientH + 20 || m.x < -20 || m.x > ambientW + 20) {
          motes[i] = makeMote(false);
          continue;
        }
        const twinkle = 0.5 + 0.5 * Math.sin(now / 600 * m.speed + m.phase);
        actx.font = font(m.size);
        actx.fillStyle = night
          ? hsl(m.hue, 0.85, 0.62, 0.12 + twinkle * 0.38)
          : hsl(m.hue, 0.6, 0.42, 0.1 + twinkle * 0.22);
        actx.fillText(m.ch, m.x, m.y);
      }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      if (reduceMotion) {
        if (dirty) {
          draw(now);
          dirty = false;
        }
        return;
      }

      drawAmbient(now, dt);

      // Characters near the pointer come loose and settle again.
      if (pointer.active) {
        const radius = 6;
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

      // A few characters flicker, and highlights on the bloom twinkle, so
      // the rose never sits quite still.
      if (now - lastShimmer > 110 && cells.length) {
        lastShimmer = now;
        const n = Math.max(1, Math.round(cells.length * 0.003));
        for (let i = 0; i < n; i++) {
          const c = cells[(Math.random() * cells.length) | 0];
          c.scrambleUntil = Math.max(c.scrambleUntil, now + 140);
        }
        if (highlights.length && Math.random() < 0.55) {
          const h = highlights[(Math.random() * highlights.length) | 0];
          h.flashUntil = now + 380 + Math.random() * 300;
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
    <main ref={rootRef} className={`ascii-rose ascii-rose--${theme}`}>
      <canvas ref={ambientRef} className="ascii-rose__ambient" aria-hidden="true" />
      {showThemeToggle && (
        <button
          type="button"
          className="ascii-rose__toggle"
          onClick={() => setTheme((t) => (t === "night" ? "paper" : "night"))}
          aria-label={`Switch to ${theme === "night" ? "paper" : "night"} look`}
        >
          {theme === "night" ? "paper" : "night"}
        </button>
      )}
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
