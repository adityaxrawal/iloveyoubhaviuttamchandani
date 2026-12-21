import { useMemo } from "react";
import metrics from "../data/metrics.json";
import type { AnalysisResult } from "../lib/types";
import { buildAlmanac } from "./data";
import Hero from "./chapters/Hero";
import NightClock from "./chapters/NightClock";
import Thread from "./chapters/Thread";
import TwelveSeconds from "./chapters/TwelveSeconds";
import Dictionary from "./chapters/Dictionary";
import Kisses from "./chapters/Kisses";
import Finale from "./chapters/Finale";
import styles from "./almanac.module.css";

/** /texting: our year of messages, told as a night sky. */
export default function AlmanacPage() {
  const almanac = useMemo(() => buildAlmanac(metrics as unknown as AnalysisResult), []);

  return (
    <main className={styles.page}>
      <Hero almanac={almanac} />
      <NightClock almanac={almanac} />
      <Thread almanac={almanac} />
      <TwelveSeconds almanac={almanac} />
      <Dictionary almanac={almanac} />
      <Kisses almanac={almanac} />
      <Finale almanac={almanac} />
    </main>
  );
}
