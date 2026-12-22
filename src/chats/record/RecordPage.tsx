import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import Lenis from "lenis";
import metrics from "../data/metrics.json";
import type { AnalysisResult } from "../lib/types";
import { buildAlmanac } from "./data";
import PlayerProvider from "./PlayerProvider";
import MiniPlayer from "./MiniPlayer";
import Tracklist from "./Tracklist";
import Sleeve from "./tracks/Sleeve";
import Equaliser from "./tracks/Equaliser";
import NoSkips from "./tracks/NoSkips";
import Duet from "./tracks/Duet";
import Words from "./tracks/Words";
import Hidden from "./tracks/Hidden";
import Outro from "./tracks/Outro";
import styles from "./record.module.css";

/** Only this page uses these, so they load here rather than in index.html. */
const FONTS = "https://fonts.googleapis.com/css2?family=Gloock&family=Syne:wght@500;600;700&display=swap";

function Gap() {
  return <div className={styles.gap} aria-hidden="true" />;
}

/** /texting: "Tuned to You", our year of messages pressed onto a record. */
export default function RecordPage() {
  const reduceMotion = useReducedMotion();
  const almanac = useMemo(() => buildAlmanac(metrics as unknown as AnalysisResult), []);
  const lenisRef = useRef<Lenis | null>(null);

  /*
   * The record comes shrink-wrapped, and her first tap unwraps it. Browsers
   * only let a page play sound after a tap, click or key press (scrolling
   * doesn't count), so this tap is what lets the song start when the needle
   * drops. Until then the page stays at the top.
   */
  const [unwrapped, setUnwrapped] = useState(false);
  const unwrappedRef = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (unwrapped) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    // Start at the sleeve, whatever scroll position the browser brought back.
    const toTop = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
      lenisRef.current?.scrollTo(0, { immediate: true, force: true });
    };
    toTop();
    const frame = requestAnimationFrame(toTop);
    window.addEventListener("load", toTop);
    window.addEventListener("scroll", toTop);
    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      if ([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "End", "Home"].includes(e.key)) e.preventDefault();
    };
    const open = () => {
      unwrappedRef.current = true;
      setUnwrapped(true);
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);
    // pointerup and keyup come after the player's own unlock on pointerdown and keydown.
    window.addEventListener("pointerup", open);
    window.addEventListener("keyup", open);
    return () => {
      root.style.overflow = before;
      cancelAnimationFrame(frame);
      window.removeEventListener("load", toTop);
      window.removeEventListener("scroll", toTop);
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
      window.removeEventListener("pointerup", open);
      window.removeEventListener("keyup", open);
    };
  }, [unwrapped]);

  // Heavy, smooth scrolling, like a hand on a platter.
  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
    if (!unwrappedRef.current) lenis.stop();
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (unwrapped) lenisRef.current?.start();
  }, [unwrapped]);

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView();
  }, []);

  return (
    <PlayerProvider>
      <main className={styles.page}>
        {/* React hoists this into <head>. */}
        <link rel="stylesheet" href={FONTS} precedence="default" />
        <div className={styles.velvet} aria-hidden="true" />
        <Tracklist onJump={jump} />
        <MiniPlayer />
        <Sleeve almanac={almanac} unwrapped={unwrapped} />
        <Equaliser almanac={almanac} />
        <Gap />
        <NoSkips almanac={almanac} />
        <Gap />
        <Duet almanac={almanac} />
        <Gap />
        <Words almanac={almanac} />
        <Gap />
        <Hidden almanac={almanac} />
        <Outro almanac={almanac} />
      </main>
    </PlayerProvider>
  );
}
