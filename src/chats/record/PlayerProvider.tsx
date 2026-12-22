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

interface Graph {
  context: AudioContext;
  gain: GainNode;
  analyser: AnalyserNode;
  bins: Uint8Array<ArrayBuffer>;
}

export default function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Volume goes through Web Audio, because iPhones ignore audio.volume. The
  // analyser lets the page move with the music.
  const graphRef = useRef<Graph | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(START_VOLUME);
  const volumeRef = useRef(START_VOLUME);

  useEffect(() => {
    if (!SONG_URL) return;
    const audio = new Audio(SONG_URL);
    audio.loop = true;
    audio.preload = "none";
    audioRef.current = audio;
    return () => {
      audio.pause();
      void graphRef.current?.context.close();
      graphRef.current = null;
    };
  }, []);

  const graph = useCallback((): Graph | null => {
    const audio = audioRef.current;
    if (!audio) return null;
    if (!graphRef.current) {
      const context = new AudioContext();
      const gain = context.createGain();
      const analyser = context.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      gain.gain.value = 0;
      context.createMediaElementSource(audio).connect(analyser).connect(gain).connect(context.destination);
      graphRef.current = { context, gain, analyser, bins: new Uint8Array(analyser.frequencyBinCount) };
    }
    return graphRef.current;
  }, []);

  /** Glide the volume, so the song never starts or stops abruptly. */
  const rampTo = useCallback((level: number, seconds: number) => {
    const g = graphRef.current;
    if (!g) return;
    const now = g.context.currentTime;
    g.gain.gain.cancelScheduledValues(now);
    g.gain.gain.setValueAtTime(g.gain.gain.value, now);
    g.gain.gain.linearRampToValueAtTime(level, now + seconds);
  }, []);

  const [waiting, setWaiting] = useState(false);
  // Once the reader has paused the song, the needle drop doesn't start it again.
  const stoppedByReader = useRef(false);
  // The needle drop tries once; scrolling on must not try again and again.
  const autoTried = useRef(false);

  const start = useCallback((): Promise<boolean> => {
    const audio = audioRef.current;
    const g = graph();
    if (!audio || !g) return Promise.resolve(false);
    if (!audio.paused) return Promise.resolve(true);
    // play() first: it refuses at once when the browser wants a tap first.
    return audio
      .play()
      .then(() => g.context.resume())
      .then(() => {
        setPlaying(true);
        setWaiting(false);
        rampTo(volumeRef.current / 100, 2.5);
        return true;
      })
      .catch(() => false);
  }, [graph, rampTo]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;
    setPlaying(false);
    rampTo(0, 0.8);
    window.setTimeout(() => audio.pause(), 850);
  }, [rampTo]);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      stoppedByReader.current = false;
      void start();
    } else {
      stoppedByReader.current = true;
      stop();
    }
  }, [start, stop]);

  const autoplay = useCallback(() => {
    if (autoTried.current || stoppedByReader.current || !audioRef.current?.paused) return;
    autoTried.current = true;
    void start().then((ok) => {
      if (ok) return;
      // Not allowed yet: start on the reader's next tap, click or key.
      setWaiting(true);
      const go = () => {
        window.removeEventListener("pointerdown", go);
        window.removeEventListener("keydown", go);
        if (!stoppedByReader.current) void start();
        else setWaiting(false);
      };
      window.addEventListener("pointerdown", go);
      window.addEventListener("keydown", go);
    });
  }, [start]);

  const setVolume = useCallback(
    (next: number) => {
      volumeRef.current = next;
      setVolumeState(next);
      if (audioRef.current && !audioRef.current.paused) rampTo(next / 100, 0.15);
    },
    [rampTo],
  );

  const levels = useCallback(() => {
    const g = graphRef.current;
    if (!g || audioRef.current?.paused) return null;
    g.analyser.getByteFrequencyData(g.bins);
    return g.bins;
  }, []);

  const player = useMemo<Player>(
    () => ({ playing, volume, available: Boolean(SONG_URL), toggle, autoplay, waiting, setVolume, levels }),
    [playing, volume, toggle, autoplay, waiting, setVolume, levels],
  );

  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>;
}
