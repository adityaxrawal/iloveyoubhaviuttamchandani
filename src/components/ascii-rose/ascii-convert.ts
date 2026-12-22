// Turns an image into a grid of coloured ASCII characters.
//
// The common image-to-ASCII recipe, with three refinements for detail:
// 1. Mask out the page background so only the subject is drawn.
// 2. Split pixels into colour families (the bloom's reds, the leaves' greens)
//    and stretch each family's brightness over its own full range, after an
//    unsharp mask, so folds inside the dark bud show as clearly as leaf veins.
// 3. Split the image into character cells. A character is about twice as tall
//    as it is wide, so each cell samples a tall rectangle.
// 4. Pick each cell's character:
//    - on the outline (cell only partly covered), the character whose own ink
//      sits where the cell's ink sits, sampled in a 2x3 grid, so a cell filled
//      on its left gets "]" or "|" and a petal tip gets "^" or "'" (after Alex
//      Harri's write-up on shape-matched ASCII);
//    - on a strong inner edge (Sobel filter), a line that follows it: | - / \
//    - anywhere else, a character from a light-to-dense ramp by brightness.
// 5. The cell's average colour becomes the ink colour.
//
// Kept free of DOM and React so it can run anywhere (and be tested in Node).

export type RGB = readonly [number, number, number];

/** Sub-cell samples, row by row: top-left, top-right, mid-left ... */
export const SAMPLE_COLS = 2;
export const SAMPLE_ROWS = 3;
export const SAMPLES = SAMPLE_COLS * SAMPLE_ROWS;

export interface AsciiCell {
  col: number;
  row: number;
  /** Final character for this cell. */
  ch: string;
  r: number;
  g: number;
  b: number;
  /** 0 to 1: how much ink the cell holds (used for glow and alpha). */
  level: number;
  /** Colour family index, 0 for the bloom, 1 for the leaves and stem. */
  family: number;
}

export interface AsciiGrid {
  cols: number;
  rows: number;
  /** Only the cells that hold part of the picture. */
  cells: AsciiCell[];
}

export interface Glyph {
  ch: string;
  /** Ink in each of the six sample regions, 0 to 1. */
  shape: number[];
}

export interface ConvertOptions {
  cols: number;
  /** Height of a character cell divided by its width. */
  cellAspect: number;
  background: RGB;
  /** How far a pixel's colour must be from the background to count as ink. */
  backgroundTolerance: number;
  /** Share of a cell that must be ink before it gets a character. */
  coverage: number;
  /** Glyph shapes to choose from (see normaliseGlyphs). */
  glyphs: Glyph[];
  /**
   * Lowest ink a picture pixel may carry (0 to 1), so the darkest parts of a
   * solid shape still read as filled in, not hollow.
   */
  inkFloor: number;
  /**
   * Most ink a pixel may carry (0 to 1). Below 1 keeps solid areas in mid-weight
   * characters instead of all turning into the heaviest one.
   */
  inkMax: number;
  /** Dark ink on a light page: darker pixels carry more ink. */
  invert: boolean;
  /** Shapes the tone curve: below 1 lifts, above 1 deepens. */
  gamma: number;
  /** Above 1 pushes each cell's samples apart so shapes come out crisper. */
  sharpen: number;
  /** Characters from lightest to densest for cells that are evenly filled. */
  ramp: string;
  /** Cells with less picture than this (0 to 1) are outline cells. */
  outlineCoverage: number;
  /** Unsharp-mask strength on brightness before sampling; brings out folds. */
  localContrast: number;
  /** Average Sobel strength in a cell above which a line character is used. */
  edgeThreshold: number;
  /** Share of edge strength that must agree on one direction. */
  edgeAgreement: number;
}

export const luminance = (r: number, g: number, b: number) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Hue in degrees, 0 to 360. */
function hueOf(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h: number;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Reds, pinks and warm browns belong to the bloom; the rest to the leaves. */
const familyOf = (r: number, g: number, b: number) => {
  const h = hueOf(r, g, b);
  return h < 45 || h > 290 ? 0 : 1;
};

/** Printable ASCII, the space left out (an empty cell is simply skipped). */
export const PRINTABLE = Array.from({ length: 94 }, (_, i) =>
  String.fromCharCode(33 + i),
).join("");

/**
 * Normalises raw glyph ink so the inkiest region of any glyph is 1, then
 * drops glyphs whose shape duplicates an earlier one.
 */
export function normaliseGlyphs(raw: Glyph[]): Glyph[] {
  let max = 0;
  for (const g of raw) for (const v of g.shape) max = Math.max(max, v);
  if (max === 0) return raw;
  const seen = new Set<string>();
  const out: Glyph[] = [];
  for (const g of raw) {
    const shape = g.shape.map((v) => v / max);
    const key = shape.map((v) => v.toFixed(2)).join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ ch: g.ch, shape });
  }
  return out;
}

function nearestGlyph(v: number[], glyphs: Glyph[]): Glyph {
  let best = glyphs[0];
  let bestD = Infinity;
  for (const g of glyphs) {
    let d = 0;
    for (let k = 0; k < SAMPLES; k++) {
      const diff = g.shape[k] - v[k];
      d += diff * diff;
    }
    if (d < bestD) {
      bestD = d;
      best = g;
    }
  }
  return best;
}

function boxBlur(
  src: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const tmp = new Float32Array(src.length);
  const out = new Float32Array(src.length);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let s = 0;
      let n = 0;
      for (let k = -radius; k <= radius; k++) {
        const xx = x + k;
        if (xx < 0 || xx >= width) continue;
        s += src[y * width + xx];
        n++;
      }
      tmp[y * width + x] = s / n;
    }
  }
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let s = 0;
      let n = 0;
      for (let k = -radius; k <= radius; k++) {
        const yy = y + k;
        if (yy < 0 || yy >= height) continue;
        s += tmp[yy * width + x];
        n++;
      }
      out[y * width + x] = s / n;
    }
  }
  return out;
}

const EDGE_CHARS = ["-", "\\", "|", "/"] as const;

export function imageToAscii(
  data: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  options: ConvertOptions,
): AsciiGrid {
  const {
    cols,
    cellAspect,
    background,
    backgroundTolerance,
    coverage,
    glyphs,
    inkFloor,
    inkMax,
    invert,
    gamma,
    sharpen,
    ramp,
    outlineCoverage,
    localContrast,
    edgeThreshold,
    edgeAgreement,
  } = options;

  const size = width * height;
  const lum = new Float32Array(size);
  const fam = new Int8Array(size).fill(-1); // -1 is background
  const tol2 = backgroundTolerance * backgroundTolerance;

  for (let i = 0; i < size; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    lum[i] = luminance(r, g, b);
    const dr = r - background[0];
    const dg = g - background[1];
    const db = b - background[2];
    if (dr * dr + dg * dg + db * db > tol2 && data[p + 3] > 128) {
      fam[i] = familyOf(r, g, b);
    }
  }

  // Sobel gradient of the brightness, for the inner-edge lines.
  const gx = new Float32Array(size);
  const gy = new Float32Array(size);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x;
      const tl = lum[i - width - 1];
      const t = lum[i - width];
      const tr = lum[i - width + 1];
      const l = lum[i - 1];
      const r = lum[i + 1];
      const bl = lum[i + width - 1];
      const bm = lum[i + width];
      const br = lum[i + width + 1];
      gx[i] = tr + 2 * r + br - (tl + 2 * l + bl);
      gy[i] = bl + 2 * bm + br - (tl + 2 * t + tr);
    }
  }

  // Unsharp mask: push each pixel away from its 5x5 neighbourhood average,
  // which deepens the creases between petals and the veins in the leaves.
  const tone = localContrast > 0 ? boxBlur(lum, width, height, 2) : lum;
  if (localContrast > 0) {
    for (let i = 0; i < size; i++) {
      tone[i] = lum[i] + localContrast * (lum[i] - tone[i]);
    }
  }

  // Each family's brightness range, ignoring the extreme 2% at either end.
  const famLums: number[][] = [[], []];
  for (let i = 0; i < size; i++) if (fam[i] >= 0) famLums[fam[i]].push(tone[i]);
  const ranges = famLums.map((list) => {
    if (!list.length) return [0, 255];
    list.sort((a, b) => a - b);
    const lo = list[Math.floor(list.length * 0.02)];
    const hi = list[Math.floor(list.length * 0.98)];
    return [lo, Math.max(lo + 1, hi)];
  });

  // Ink per pixel, 0 for background.
  const ink = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const f = fam[i];
    if (f < 0) continue;
    const [lo, hi] = ranges[f];
    let t = Math.min(1, Math.max(0, (tone[i] - lo) / (hi - lo)));
    if (invert) t = 1 - t;
    t = Math.pow(t, gamma);
    ink[i] = inkFloor + (inkMax - inkFloor) * t;
  }

  const cellW = width / cols;
  const cellH = cellW * cellAspect;
  const rows = Math.floor(height / cellH);
  const subW = cellW / SAMPLE_COLS;
  const subH = cellH / SAMPLE_ROWS;

  const cells: AsciiCell[] = [];
  const cache = new Map<string, string>();
  const v = new Array<number>(SAMPLES).fill(0);
  const bins = [0, 0, 0, 0];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let total = 0;
      let inked = 0;
      let inkSum = 0;
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let edgeSum = 0;
      bins.fill(0);
      const famCount = [0, 0];

      for (let sy = 0; sy < SAMPLE_ROWS; sy++) {
        for (let sx = 0; sx < SAMPLE_COLS; sx++) {
          const x0 = Math.floor(col * cellW + sx * subW);
          const x1 = Math.min(width, Math.floor(col * cellW + (sx + 1) * subW));
          const y0 = Math.floor(row * cellH + sy * subH);
          const y1 = Math.min(height, Math.floor(row * cellH + (sy + 1) * subH));
          let sum = 0;
          let n = 0;
          for (let y = y0; y < y1; y++) {
            for (let x = x0; x < x1; x++) {
              const i = y * width + x;
              n++;
              const f = fam[i];
              if (f < 0) continue;
              sum += ink[i];
              inked++;
              famCount[f]++;
              const p = i * 4;
              sr += data[p];
              sg += data[p + 1];
              sb += data[p + 2];
              const mag = Math.hypot(gx[i], gy[i]);
              if (mag > 0) {
                // The edge runs at right angles to the gradient.
                let angle = (Math.atan2(gy[i], gx[i]) * 180) / Math.PI + 90;
                angle = ((angle % 180) + 180) % 180;
                bins[Math.round(angle / 45) % 4] += mag;
                edgeSum += mag;
              }
            }
          }
          total += n;
          inkSum += sum;
          v[sy * SAMPLE_COLS + sx] = n ? sum / n : 0;
        }
      }

      const filled = total ? inked / total : 0;
      if (filled < coverage) continue;
      const tone01 = Math.min(
        1,
        Math.max(0, (inkSum / inked - inkFloor) / (inkMax - inkFloor)),
      );

      let ch: string;
      let best = 0;
      for (let k = 1; k < 4; k++) if (bins[k] > bins[best]) best = k;

      if (filled < outlineCoverage) {
        // Outline cell: match the character's shape to where the ink sits.
        let peak = 0;
        for (let k = 0; k < SAMPLES; k++) peak = Math.max(peak, v[k]);
        if (peak > 0 && sharpen !== 1) {
          for (let k = 0; k < SAMPLES; k++) {
            v[k] = Math.pow(v[k] / peak, sharpen) * peak;
          }
        }
        const key = v.map((x) => Math.round(x * 24)).join(",");
        const hit = cache.get(key);
        if (hit === undefined) {
          ch = nearestGlyph(v, glyphs).ch;
          cache.set(key, ch);
        } else {
          ch = hit;
        }
      } else if (
        edgeSum / inked > edgeThreshold &&
        bins[best] / edgeSum >= edgeAgreement
      ) {
        // A crease or vein inside the picture: a line along it.
        ch = EDGE_CHARS[best];
      } else {
        ch = ramp[Math.round(tone01 * (ramp.length - 1))];
      }

      cells.push({
        col,
        row,
        ch,
        r: Math.round(sr / inked),
        g: Math.round(sg / inked),
        b: Math.round(sb / inked),
        level: tone01,
        family: famCount[0] >= famCount[1] ? 0 : 1,
      });
    }
  }

  return { cols, rows, cells };
}

/** Plain-text version of a grid, handy for copying or tests. */
export function gridToText(grid: AsciiGrid): string {
  const lines = Array.from({ length: grid.rows }, () =>
    new Array<string>(grid.cols).fill(" "),
  );
  for (const c of grid.cells) lines[c.row][c.col] = c.ch;
  return lines.map((l) => l.join("").trimEnd()).join("\n");
}
