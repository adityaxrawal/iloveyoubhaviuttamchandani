import { useCallback, useEffect, useMemo, useRef } from "react";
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

  // Always open at the sleeve, whatever scroll position the browser remembers.
  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
  }, []);

  // Heavy, smooth scrolling, like a hand on a platter.
  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
    lenisRef.current = lenis;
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
    </PlayerProvider>
  );
}
