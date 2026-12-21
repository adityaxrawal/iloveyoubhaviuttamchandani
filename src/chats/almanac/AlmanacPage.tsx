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
import NightSky from "./NightSky";
import Constellation from "./Constellation";
import MoonProgress from "./MoonProgress";
import SongPlayer from "./SongPlayer";
import styles from "./almanac.module.css";

/** Only this page uses these, so they load here rather than in index.html. */
const FONTS =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700" +
  "&family=Newsreader:ital,opsz,wght@0,6..72,300..600;1,6..72,300..600&family=Pinyon+Script&display=swap";

/** /texting: our year of messages, told as a night sky. */
export default function AlmanacPage() {
  const almanac = useMemo(() => buildAlmanac(metrics as unknown as AnalysisResult), []);

  return (
    <main className={styles.page}>
      {/* React hoists this into <head>. */}
      <link rel="stylesheet" href={FONTS} precedence="default" />
      <NightSky />
      <MoonProgress />
      <SongPlayer />
      <Hero almanac={almanac} />
      <NightClock almanac={almanac} />
      <Constellation />
      <Thread almanac={almanac} />
      <Constellation />
      <TwelveSeconds almanac={almanac} />
      <Constellation />
      <Dictionary almanac={almanac} />
      <Constellation />
      <Kisses almanac={almanac} />
      <Finale almanac={almanac} />
    </main>
  );
}
