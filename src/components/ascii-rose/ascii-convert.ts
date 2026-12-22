// Turns an image into a grid of coloured ASCII characters.
//
// How it works, the same way most image-to-ASCII tools do it:
// 1. Split the image into a grid of cells. A character is about twice as tall
//    as it is wide, so each cell samples a tall rectangle of pixels; otherwise
//    the picture comes out squashed.
// 2. Average each cell's colour and brightness (Rec. 709 luminance).
// 3. Pick a character from a ramp ordered from light to dense ink, so brighter
//    parts of the rose get busier characters.
// 4. Run a Sobel filter over the brightness to find edges. Where a cell sits on
//    a strong edge, use a line character (| - / \) that follows the edge, so
//    petal outlines and the stem read as drawn lines, not noise.
// 5. Cells that are mostly background become empty, so only the rose is drawn.
//
// Kept free of DOM and React so it can run anywhere (and be tested in Node).

export type RGB = readonly [number, number, number];

export interface AsciiCell {
  col: number;
  row: number;
  /** Final character for this cell. */
  ch: string;
  r: number;
  g: number;
  b: number;
  /** 0 to 1 position on the density ramp (used for shimmer and glow). */
  level: number;
  edge: boolean;
}

export interface AsciiGrid {
  cols: number;
  rows: number;
  /** Only the cells that hold part of the picture. */
  cells: AsciiCell[];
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
  /** Characters from lightest to densest, without a space. */
  ramp: string;
  /** Average Sobel strength in a cell above which an edge character is used. */
  edgeThreshold: number;
  /** Share of edge strength that must agree on one direction. */
  edgeAgreement: number;
  /** Shapes the brightness curve: below 1 lifts shadows, above 1 deepens them. */
  gamma: number;
  /**
   * Lowest point on the ramp a picture cell may use (0 to 1), so dark parts of
   * a solid shape still read as filled in, not hollow.
   */
  densityFloor: number;
  /** Dark ink on a light page: darker cells get the denser characters. */
  invert: boolean;
}

export const DEFAULT_RAMP = ".:-=+*cox%#&@";
const EDGE_CHARS = ["-", "\\", "|", "/"] as const;

export const luminance = (r: number, g: number, b: number) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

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
    ramp,
    edgeThreshold,
    edgeAgreement,
    gamma,
    densityFloor,
    invert,
  } = options;

  const size = width * height;
  const lum = new Float32Array(size);
  const ink = new Uint8Array(size);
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
    ink[i] = dr * dr + dg * dg + db * db > tol2 && data[p + 3] > 128 ? 1 : 0;
  }

  // Sobel gradient of the brightness.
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

  const cellW = width / cols;
  const cellH = cellW * cellAspect;
  const rows = Math.floor(height / cellH);

  interface Raw {
    col: number;
    row: number;
    r: number;
    g: number;
    b: number;
    lum: number;
    edgeBin: number;
  }
  const raws: Raw[] = [];

  for (let row = 0; row < rows; row++) {
    const y0 = Math.floor(row * cellH);
    const y1 = Math.min(height, Math.floor((row + 1) * cellH));
    for (let col = 0; col < cols; col++) {
      const x0 = Math.floor(col * cellW);
      const x1 = Math.min(width, Math.floor((col + 1) * cellW));
      let total = 0;
      let inked = 0;
      let sr = 0;
      let sg = 0;
      let sb = 0;
      let sl = 0;
      let edgeSum = 0;
      const bins = [0, 0, 0, 0];

      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = y * width + x;
          total++;
          const mag = Math.hypot(gx[i], gy[i]);
          if (mag > 0) {
            // The edge runs at right angles to the gradient.
            let angle = (Math.atan2(gy[i], gx[i]) * 180) / Math.PI + 90;
            angle = ((angle % 180) + 180) % 180;
            bins[Math.round(angle / 45) % 4] += mag;
            edgeSum += mag;
          }
          if (!ink[i]) continue;
          inked++;
          const p = i * 4;
          sr += data[p];
          sg += data[p + 1];
          sb += data[p + 2];
          sl += lum[i];
        }
      }

      if (total === 0 || inked / total < coverage) continue;

      let edgeBin = -1;
      if (edgeSum / total > edgeThreshold) {
        let best = 0;
        for (let k = 1; k < 4; k++) if (bins[k] > bins[best]) best = k;
        if (bins[best] / edgeSum >= edgeAgreement) edgeBin = best;
      }

      raws.push({
        col,
        row,
        r: sr / inked,
        g: sg / inked,
        b: sb / inked,
        lum: sl / inked,
        edgeBin,
      });
    }
  }

  // Stretch brightness over the picture's own range (ignoring the extreme 3%
  // at each end) so the whole ramp gets used.
  const sorted = raws.map((c) => c.lum).sort((a, b) => a - b);
  const lo = sorted[Math.floor(sorted.length * 0.03)] ?? 0;
  const hi = sorted[Math.floor(sorted.length * 0.97)] ?? 255;
  const span = Math.max(1, hi - lo);

  const cells: AsciiCell[] = raws.map((c) => {
    const bright = Math.min(1, Math.max(0, (c.lum - lo) / span));
    const shaded = Math.pow(invert ? 1 - bright : bright, gamma);
    const t = densityFloor + (1 - densityFloor) * shaded;
    const edge = c.edgeBin >= 0;
    const ch = edge
      ? EDGE_CHARS[c.edgeBin]
      : ramp[Math.round(t * (ramp.length - 1))];
    return {
      col: c.col,
      row: c.row,
      ch,
      r: Math.round(c.r),
      g: Math.round(c.g),
      b: Math.round(c.b),
      level: t,
      edge,
    };
  });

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
