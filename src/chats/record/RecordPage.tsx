import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import Lenis from "lenis";
import metrics from "../data/metrics.json";
import type { AnalysisResult } from "../lib/types";
import { buildAlmanac } from "./data";
import PlayerProvider from "./PlayerProvider";
import { usePlayer } from "./playerContext";
import Loader from "./Loader";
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
const FONTS =
  "https://fonts.googleapis.com/css2?family=Gloock&family=Syne:wght@500;600;700&display=swap";

function Gap() {
  return <div className={styles.gap} aria-hidden="true" />;
}

/** /texting: "Tuned to You", our year of messages pressed onto a record. */
export default function RecordPage() {
  return (
    <PlayerProvider>
      <Record />
    </PlayerProvider>
  );
}

const SCROLL_KEYS = [
  " ",
  "PageDown",
  "PageUp",
  "ArrowDown",
  "ArrowUp",
  "End",
  "Home",
];

function Record() {
  const reduceMotion = useReducedMotion();
  const player = usePlayer();
  const almanac = useMemo(
    () => buildAlmanac(metrics as unknown as AnalysisResult),
    [],
  );
  const lenisRef = useRef<Lenis | null>(null);
  // The loader stays up until the whole song has downloaded.
  const [loading, setLoading] = useState(player.available);
  const loadingRef = useRef(loading);
  const finishLoading = useCallback(() => {
    loadingRef.current = false;
    setLoading(false);
  }, []);

  // Always open at the sleeve, whatever scroll position the browser remembers.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  // While the song downloads, the page holds still at the sleeve.
  useEffect(() => {
    if (!loading) return;
    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      // Space and Enter still press the loader's record.
      if (e.target instanceof HTMLButtonElement) return;
      if (SCROLL_KEYS.includes(e.key)) e.preventDefault();
    };
    const toTop = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);
    window.addEventListener("scroll", toTop);
    return () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
      window.removeEventListener("scroll", toTop);
    };
  }, [loading]);

  // Heavy, smooth scrolling, like a hand on a platter.
  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.9,
    });
    lenisRef.current = lenis;
    if (loadingRef.current) lenis.stop();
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
    if (!loading) lenisRef.current?.start();
  }, [loading]);

  const jump = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView();
  }, []);

  return (
    <main className={styles.page}>
      {/* React hoists this into <head>. */}
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <div className={styles.velvet} aria-hidden="true" />
      <AnimatePresence>
        {loading && (
          <Loader
            key="loader"
            loaded={player.loaded}
            ready={player.ready}
            onDone={finishLoading}
          />
        )}
      </AnimatePresence>
      <Tracklist onJump={jump} />
      <MiniPlayer />
      <Sleeve almanac={almanac} />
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
  );
}
