import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { PlayerContext } from "./playerContext";
import type { Player } from "./playerContext";

/**
 * Our song. Drop one audio file into src/chats/record/audio/ and the record
 * player can play it; with no file, the play controls stay hidden.
 */
const SONGS = import.meta.glob<string>("./audio/*.{mp3,m4a,aac,ogg,wav}", {
  eager: true,
  query: "?url",
  import: "default",
});
const SONG_URL = Object.values(SONGS)[0];

/** Starts at 30%, as Aditya asked; the fader changes it. */
const START_VOLUME = 30;

/** Anything browsers count as the reader asking for sound. */
const GESTURES = ["pointerdown", "pointerup", "click", "touchend", "keydown"] as const;

interface Graph {
  context: AudioContext;
  gain: GainNode;
  analyser: AnalyserNode;
  bins: Uint8Array<ArrayBuffer>;
}

/*
 * How the song gets permission to play.
 *
 * Browsers (Safari above all) only allow sound that starts inside a tap,
 * click or key press, and scrolling doesn't count. So on the reader's very
 * first tap, click or key anywhere on the page, we build the audio graph and
 * unlock the song by starting it silently, inside that gesture. After that
 * the needle drop may start it for real. If the needle drops before any tap
 * at all, the page asks for one, and that tap starts the song.
 *
 * Inside a gesture, resume() and play() are both called straight away, never
 * after an await, because Safari forgets the gesture once anything waits.
 */
export default function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Volume goes through Web Audio, because iPhones ignore audio.volume. The
  // analyser lets the page move with the music.
  const graphRef = useRef<Graph | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(START_VOLUME);
  const volumeRef = useRef(START_VOLUME);
  const [waiting, setWaiting] = useState(false);
  const waitingRef = useRef(false);
  /** Whether the song should be heard right now. */
  const wantRef = useRef(false);
  /** Once the reader has paused the song, the needle drop doesn't start it again. */
  const stoppedByReader = useRef(false);
  /** The needle drop tries once; scrolling on must not try again and again. */
  const autoTried = useRef(false);
  /** When a tap last started the song for the page, so that same tap on a play button doesn't stop it. */
  const tapStartedAt = useRef(-Infinity);

  useEffect(() => {
    if (!SONG_URL) return;
    const audio = new Audio(SONG_URL);
    audio.loop = true;
    audio.preload = "metadata";
    audioRef.current = audio;
    return () => {
      audio.pause();
      void graphRef.current?.context.close();
      graphRef.current = null;
    };
  }, []);

  /** Set the level now, through the graph when there is one. */
  const setLevel = useCallback((level: number) => {
    const g = graphRef.current;
    if (g) {
      g.gain.gain.cancelScheduledValues(g.context.currentTime);
      g.gain.gain.value = level;
    } else if (audioRef.current) audioRef.current.volume = level;
  }, []);

  /** Glide the volume, so the song never starts or stops abruptly. */
  const rampTo = useCallback(
    (level: number, seconds: number) => {
      const g = graphRef.current;
      if (!g) {
        setLevel(level);
        return;
      }
      const now = g.context.currentTime;
      g.gain.gain.cancelScheduledValues(now);
      g.gain.gain.setValueAtTime(g.gain.gain.value, now);
      g.gain.gain.linearRampToValueAtTime(level, now + seconds);
    },
    [setLevel],
  );

  const markWaiting = useCallback((on: boolean) => {
    waitingRef.current = on;
    setWaiting(on);
  }, []);

  /**
   * Starts the song. Call it straight from a gesture where there is one.
   * Resolves true once it plays, false if the browser said no.
   */
  const start = useCallback((): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return Promise.resolve(false);
    wantRef.current = true;
    const g = graphRef.current;
    if (g && g.context.state !== "running") void g.context.resume();
    const begin = () => {
      setPlaying(true);
      markWaiting(false);
      rampTo(volumeRef.current / 100, 2.5);
    };
    if (!audio.paused) {
      begin();
      return Promise.resolve(true);
    }
    if (!g) audio.volume = 0;
    return audio
      .play()
      .then(() => {
        if (wantRef.current) begin();
        return true;
      })
      .catch(() => {
        wantRef.current = false;
        return false;
      });
  }, [rampTo, markWaiting]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    wantRef.current = false;
    setPlaying(false);
    if (!audio || audio.paused) return;
    rampTo(0, 0.8);
    window.setTimeout(() => {
      if (!wantRef.current) audio.pause();
    }, 850);
  }, [rampTo]);

  // The first tap, click or key press anywhere: build the graph and unlock the song.
  useEffect(() => {
    const unlock = () => {
      for (const type of GESTURES) window.removeEventListener(type, unlock, true);
      const audio = audioRef.current;
      if (!audio) return;
      if (!graphRef.current) {
        try {
          const context = new AudioContext();
          const gain = context.createGain();
          const analyser = context.createAnalyser();
          analyser.fftSize = 64;
          analyser.smoothingTimeConstant = 0.78;
          gain.gain.value = audio.paused ? 0 : audio.volume;
          audio.volume = 1;
          context.createMediaElementSource(audio).connect(analyser).connect(gain).connect(context.destination);
          graphRef.current = { context, gain, analyser, bins: new Uint8Array(analyser.frequencyBinCount) };
          void context.resume();
        } catch {
          // No Web Audio: the element still plays, with its own volume.
        }
      }
      if (waitingRef.current && !stoppedByReader.current) {
        tapStartedAt.current = performance.now();
        void start();
        return;
      }
      if (audio.paused && !wantRef.current) {
        // Start silently inside the gesture, so later starts are allowed, then stop again.
        setLevel(0);
        void audio
          .play()
          .then(() => {
            if (!wantRef.current) audio.pause();
          })
          .catch(() => {});
      }
    };
    for (const type of GESTURES) window.addEventListener(type, unlock, true);
    return () => {
      for (const type of GESTURES) window.removeEventListener(type, unlock, true);
    };
  }, [start, setLevel]);

  // While the page waits for a tap after the needle dropped, any tap starts the song.
  useEffect(() => {
    if (!waiting) return;
    const go = () => {
      for (const type of GESTURES) window.removeEventListener(type, go, true);
      if (!stoppedByReader.current) {
        tapStartedAt.current = performance.now();
        void start();
      }
      markWaiting(false);
    };
    for (const type of GESTURES) window.addEventListener(type, go, true);
    return () => {
      for (const type of GESTURES) window.removeEventListener(type, go, true);
    };
  }, [waiting, start, markWaiting]);

  const toggle = useCallback(() => {
    if (wantRef.current) {
      // The tap that just started the song was meant to start it.
      if (performance.now() - tapStartedAt.current < 800) return;
      stoppedByReader.current = true;
      stop();
    } else {
      stoppedByReader.current = false;
      void start();
    }
  }, [start, stop]);

  const autoplay = useCallback(() => {
    if (autoTried.current || stoppedByReader.current || wantRef.current) return;
    autoTried.current = true;
    void start().then((ok) => {
      if (!ok && !stoppedByReader.current) markWaiting(true);
    });
  }, [start, markWaiting]);

  const setVolume = useCallback(
    (next: number) => {
      volumeRef.current = next;
      setVolumeState(next);
      if (wantRef.current) rampTo(next / 100, 0.15);
    },
    [rampTo],
  );

  const levels = useCallback(() => {
    const g = graphRef.current;
    if (!g || !wantRef.current || audioRef.current?.paused) return null;
    g.analyser.getByteFrequencyData(g.bins);
    return g.bins;
  }, []);

  const player = useMemo<Player>(
    () => ({ playing, volume, available: Boolean(SONG_URL), toggle, autoplay, waiting, setVolume, levels }),
    [playing, volume, toggle, autoplay, waiting, setVolume, levels],
  );

  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>;
}
