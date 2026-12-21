import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { AnimatePresence, motion } from "motion/react";
import styles from "./SpoolPlayer.module.css";

/**
 * Our song, on a spool of red thread. Drop one audio file into
 * src/chats/dhaaga/audio/ and the spool appears; with no file, nothing shows.
 */
const SONGS = import.meta.glob<string>("./audio/*.{mp3,m4a,aac,ogg,wav}", {
  eager: true,
  query: "?url",
  import: "default",
});
const SONG_URL = Object.values(SONGS)[0];

/** Starts at 30%, as Aditya asked; the thread slider changes it. */
const START_VOLUME = 30;

interface Graph {
  context: AudioContext;
  gain: GainNode;
}

export default function SpoolPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  // Volume goes through Web Audio, because iPhones ignore audio.volume.
  const graphRef = useRef<Graph | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(START_VOLUME);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setHint(false), 12000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(
    () => () => {
      void graphRef.current?.context.close();
    },
    [],
  );

  if (!SONG_URL) return null;

  const graph = (): Graph | null => {
    const audio = audioRef.current;
    if (!audio) return null;
    if (!graphRef.current) {
      const context = new AudioContext();
      const gain = context.createGain();
      gain.gain.value = 0;
      context.createMediaElementSource(audio).connect(gain).connect(context.destination);
      graphRef.current = { context, gain };
    }
    return graphRef.current;
  };

  /** Glide the volume, so the song never starts or stops abruptly. */
  const rampTo = (level: number, seconds: number) => {
    const g = graphRef.current;
    if (!g) return;
    const now = g.context.currentTime;
    g.gain.gain.cancelScheduledValues(now);
    g.gain.gain.setValueAtTime(g.gain.gain.value, now);
    g.gain.gain.linearRampToValueAtTime(level, now + seconds);
  };

  const toggle = async () => {
    const audio = audioRef.current;
    const g = graph();
    if (!audio || !g) return;
    setHint(false);
    if (audio.paused) {
      await g.context.resume();
      try {
        await audio.play();
      } catch {
        return;
      }
      setPlaying(true);
      rampTo(volume / 100, 2.5);
    } else {
      setPlaying(false);
      rampTo(0, 0.8);
      window.setTimeout(() => audio.pause(), 850);
    }
  };

  const changeVolume = (next: number) => {
    setVolume(next);
    if (playing) rampTo(next / 100, 0.15);
  };

  return (
    <div className={styles.player}>
      <audio ref={audioRef} src={SONG_URL} loop preload="none" />
      <button
        type="button"
        className={`${styles.spool} ${playing ? styles.spinning : ""}`}
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? "Pause our song" : "Play our song"}
      >
        <svg viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="32" r="30" className={styles.flange} />
          <circle cx="32" cy="32" r="23" className={styles.wound} />
          {[17, 20, 23].map((r) => (
            <circle key={r} cx="32" cy="32" r={r} className={styles.windings} />
          ))}
          <circle cx="32" cy="32" r="8" className={styles.core} />
          <circle cx="32" cy="32" r="3.2" className={styles.hole} />
          <path d="M 53 18 Q 62 8 70 4" className={styles.tail} />
        </svg>
      </button>

      <AnimatePresence mode="wait">
        {playing ? (
          <motion.label
            key="volume"
            className={styles.volume}
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: "auto" }}
            exit={{ opacity: 0, width: 0 }}
            transition={{ duration: 0.35 }}
          >
            <span className={styles.volumeLabel}>dheere</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={volume}
              onChange={(e) => changeVolume(Number(e.target.value))}
              aria-label="Volume"
              style={{ "--fill": `${volume}%` } as CSSProperties}
            />
            <span className={styles.volumeLabel}>tez</span>
          </motion.label>
        ) : (
          hint && (
            <motion.span
              key="hint"
              className={styles.hint}
              initial={{ opacity: 0, x: -6, rotate: -4 }}
              animate={{ opacity: 1, x: 0, rotate: -4, transition: { delay: 3.2, duration: 0.6 } }}
              exit={{ opacity: 0 }}
            >
              humara gaana, tap karo
            </motion.span>
          )
        )}
      </AnimatePresence>
    </div>
  );
}
