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

/** The events browsers count as the reader asking for sound. */
const GESTURES = ["pointerdown", "keydown", "touchend"] as const;

interface Graph {
  context: AudioContext;
  gain: GainNode;
  analyser: AnalyserNode;
  bins: Uint8Array<ArrayBuffer>;
}

/*
 * The song starts in exactly two ways:
 *  1. the first time the needle lands on the record (autoplay), and
 *  2. the play button.
 * Only the pause button stops it. Nothing else on the page pauses it.
 *
 * Browsers only allow sound once the reader has clicked, tapped or pressed a
 * key on the page; scrolling alone doesn't count. So the reader's first
 * click, tap or key press quietly prepares the song (it plays nothing). If
 * the needle lands before any, the browser keeps it silent and the play
 * button is the way in.
 */
export default function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // Volume goes through Web Audio, because iPhones ignore audio.volume. The
  // analyser lets the page move with the music. It is only ever built inside
  // a click, tap or key press, since a graph made outside one can stay silent.
  const graphRef = useRef<Graph | null>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolumeState] = useState(START_VOLUME);
  const volumeRef = useRef(START_VOLUME);
  /** Whether the song should be heard right now. */
  const wantRef = useRef(false);
  /** Once the reader has paused, the needle never starts the song again. */
  const pausedByReader = useRef(false);
  /** The needle starts the song only until it has played once. */
  const hasPlayed = useRef(false);
  /** How much of the song has downloaded, 0 to 1. */
  const [loaded, setLoaded] = useState(0);
  /** True once the whole song is here and ready to play at once. */
  const [ready, setReady] = useState(!SONG_URL);

  useEffect(() => {
    if (!SONG_URL) return;
    const audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audioRef.current = audio;

    // Download the whole song before the page opens, so it can start the
    // instant the needle lands instead of waiting on the network.
    let cancelled = false;
    let objectUrl: string | null = null;
    let fallback = 0;
    const finish = () => {
      if (cancelled) return;
      window.clearTimeout(fallback);
      setLoaded(1);
      setReady(true);
    };
    const download = async () => {
      const response = await fetch(SONG_URL);
      if (!response.ok || !response.body) throw new Error(`song: ${response.status}`);
      const total = Number(response.headers.get("content-length")) || 0;
      const reader = response.body.getReader();
      const chunks: Uint8Array<ArrayBuffer>[] = [];
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (cancelled) return;
        if (done) break;
        chunks.push(value);
        received += value.byteLength;
        // Without a size from the server, ease towards the end instead.
        setLoaded(total ? Math.min(0.99, received / total) : Math.min(0.95, received / (received + 2_000_000)));
      }
      const blob = new Blob(chunks, { type: response.headers.get("content-type") ?? "audio/mpeg" });
      objectUrl = URL.createObjectURL(blob);
      audio.src = objectUrl;
    };
    download()
      .catch(() => {
        // Stream it the usual way instead; the page must never wait forever.
        if (!cancelled) audio.src = SONG_URL;
      })
      .finally(() => {
        if (cancelled) return;
        audio.addEventListener("canplaythrough", finish, { once: true });
        audio.load();
        // Some browsers never fire canplaythrough without a gesture.
        fallback = window.setTimeout(finish, 2500);
      });
    const onPlaying = () => {
      if (!wantRef.current) return;
      hasPlayed.current = true;
      setPlaying(true);
    };
    // Only the browser or the system can pause it behind our back (a media
    // key, headphones unplugged). Show that honestly instead of pretending.
    const onPause = () => {
      if (!wantRef.current || !audio.paused) return;
      wantRef.current = false;
      setPlaying(false);
    };
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("pause", onPause);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("canplaythrough", finish);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      wantRef.current = false;
      audio.pause();
      audio.removeAttribute("src");
      void graphRef.current?.context.close();
      graphRef.current = null;
    };
  }, []);

  /** Build the Web Audio graph. Call it only inside a click, tap or key press. */
  const buildGraph = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || graphRef.current) return;
    try {
      const context = new AudioContext();
      const gain = context.createGain();
      const analyser = context.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.78;
      gain.gain.value = wantRef.current ? volumeRef.current / 100 : 0;
      audio.volume = 1;
      context.createMediaElementSource(audio).connect(analyser).connect(gain).connect(context.destination);
      graphRef.current = { context, gain, analyser, bins: new Uint8Array(analyser.frequencyBinCount) };
      void context.resume();
    } catch {
      // No Web Audio: the element still plays, with its own volume.
    }
  }, []);

  /** Glide the volume, so the song never starts or stops abruptly. */
  const rampTo = useCallback((level: number, seconds: number) => {
    const g = graphRef.current;
    if (g) {
      const now = g.context.currentTime;
      g.gain.gain.cancelScheduledValues(now);
      g.gain.gain.setValueAtTime(g.gain.gain.value, now);
      g.gain.gain.linearRampToValueAtTime(level, now + seconds);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    const from = audio.volume;
    const began = performance.now();
    const step = () => {
      const t = Math.min(1, (performance.now() - began) / (seconds * 1000));
      audio.volume = from + (level - from) * t;
      if (t < 1) requestAnimationFrame(step);
    };
    step();
  }, []);

  /** Start the song. Resolves false if the browser refused. */
  const start = useCallback((): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio) return Promise.resolve(false);
    wantRef.current = true;
    const g = graphRef.current;
    if (g && g.context.state !== "running") void g.context.resume();
    if (!g) audio.volume = 0;
    else g.gain.gain.value = 0;
    return audio
      .play()
      .then(() => {
        if (!wantRef.current) return false;
        setPlaying(true);
        hasPlayed.current = true;
        rampTo(volumeRef.current / 100, 2.5);
        return true;
      })
      .catch(() => {
        wantRef.current = false;
        setPlaying(false);
        return false;
      });
  }, [rampTo]);

  const pause = useCallback(() => {
    const audio = audioRef.current;
    wantRef.current = false;
    setPlaying(false);
    if (!audio || audio.paused) return;
    rampTo(0, 0.6);
    window.setTimeout(() => {
      if (!wantRef.current) audio.pause();
    }, 650);
  }, [rampTo]);

  // The reader's first click, tap or key press prepares the song without
  // playing it, so the needle is allowed to start it later.
  useEffect(() => {
    const prepare = () => {
      const audio = audioRef.current;
      if (!audio) return;
      buildGraph();
      // Still downloading: prepare it on the next click, tap or key instead.
      if (!audio.src) return;
      for (const type of GESTURES) window.removeEventListener(type, prepare, true);
      if (audio.paused && !wantRef.current) {
        // Start and stop in the same moment: nothing is heard, and the
        // browser now trusts this song to play.
        audio.play().catch(() => {});
        audio.pause();
      }
    };
    for (const type of GESTURES) window.addEventListener(type, prepare, true);
    return () => {
      for (const type of GESTURES) window.removeEventListener(type, prepare, true);
    };
  }, [buildGraph]);

  /** The play/pause button: the only way the reader starts or stops the song. */
  const toggle = useCallback(() => {
    if (wantRef.current) {
      pausedByReader.current = true;
      pause();
    } else {
      pausedByReader.current = false;
      buildGraph();
      void start();
    }
  }, [buildGraph, start, pause]);

  /** The needle has landed on the record. */
  const autoplay = useCallback(() => {
    if (hasPlayed.current || pausedByReader.current || wantRef.current) return;
    void start();
  }, [start]);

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
    () => ({ playing, volume, available: Boolean(SONG_URL), loaded, ready, toggle, autoplay, setVolume, levels }),
    [playing, volume, loaded, ready, toggle, autoplay, setVolume, levels],
  );

  return <PlayerContext.Provider value={player}>{children}</PlayerContext.Provider>;
}
