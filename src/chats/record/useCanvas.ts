import { useCallback, useEffect, useRef } from "react";

export interface CanvasSize {
  /** CSS pixels. */
  width: number;
  height: number;
}

/**
 * A crisp canvas that follows its element's size. `draw` gets a context
 * already scaled to CSS pixels. Call the returned `redraw` whenever what it
 * shows changes (on scroll, on each audio frame).
 */
export function useCanvas(draw: (ctx: CanvasRenderingContext2D, size: CanvasSize) => void) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawRef = useRef(draw);
  const sizeRef = useRef<CanvasSize>({ width: 0, height: 0 });

  useEffect(() => {
    drawRef.current = draw;
  });

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const { width, height } = sizeRef.current;
    if (!canvas || !ctx || !width || !height) return;
    const dpr = canvas.width / width;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    drawRef.current(ctx, sizeRef.current);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width: rect.width, height: rect.height };
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      redraw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    void document.fonts?.ready.then(redraw);
    return () => observer.disconnect();
  }, [redraw]);

  return { canvasRef, redraw };
}
