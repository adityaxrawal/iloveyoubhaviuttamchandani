import { useEffect, useMemo, useRef } from "react";
import { useReducedMotion } from "motion/react";
import Lenis from "lenis";
import metrics from "../data/metrics.json";
import type { AnalysisResult } from "../lib/types";
import { buildAlmanac } from "./data";
import GlobalThread from "./GlobalThread";
import SpoolPlayer from "./SpoolPlayer";
import Opening from "./scenes/Opening";
import Clock from "./scenes/Clock";
import Hoop from "./scenes/Hoop";
import TugOfWar from "./scenes/TugOfWar";
import Reply from "./scenes/Reply";
import Clothesline from "./scenes/Clothesline";
import Kisses from "./scenes/Kisses";
import HeartFinale from "./scenes/HeartFinale";
import styles from "./dhaaga.module.css";

/** Only this page uses these, so they load here rather than in index.html. */
const FONTS = "https://fonts.googleapis.com/css2?family=Kalam:wght@300;400;700&family=Rozha+One&display=swap";

/** /texting: our year of messages, told along one red thread. */
export default function DhaagaPage() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const almanac = useMemo(() => buildAlmanac(metrics as unknown as AnalysisResult), []);

  // Weighted, smooth scrolling, so pulling the thread feels like pulling a thread.
  useEffect(() => {
    if (reduceMotion) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
    };
  }, [reduceMotion]);

  return (
    <main ref={ref} className={styles.page}>
      {/* React hoists this into <head>. */}
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <GlobalThread container={ref} />
      <SpoolPlayer />
      <Opening almanac={almanac} />
      <Clock almanac={almanac} />
      <Hoop almanac={almanac} />
      <TugOfWar almanac={almanac} />
      <Reply seconds={Math.round((almanac.replySeconds.him + almanac.replySeconds.her) / 2)} />
      <Clothesline almanac={almanac} />
      <Kisses almanac={almanac} />
      <HeartFinale almanac={almanac} />
    </main>
  );
}
