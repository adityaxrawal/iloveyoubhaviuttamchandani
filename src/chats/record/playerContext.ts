import { createContext, useContext } from "react";

export interface Player {
  /** Whether the song is playing right now. */
  playing: boolean;
  /** 0 to 100. */
  volume: number;
  /** False when no song file is in the audio folder. */
  available: boolean;
  /** How much of the song has downloaded, 0 to 1. */
  loaded: number;
  /** True once the whole song has downloaded and can start at once. */
  ready: boolean;
  toggle: () => void;
  /**
   * The needle has landed on the record. Starts the song if it has never
   * played and the reader hasn't paused it. Browsers keep it silent until
   * the reader has clicked, tapped or pressed a key on the page.
   */
  autoplay: () => void;
  setVolume: (volume: number) => void;
  /**
   * How loud the song is right now, 0 to 1, per frequency band. Read it in
   * an animation frame; it is empty while the song is stopped.
   */
  levels: () => Uint8Array | null;
}

export const PlayerContext = createContext<Player | null>(null);

export function usePlayer(): Player {
  const player = useContext(PlayerContext);
  if (!player) throw new Error("usePlayer needs a PlayerProvider");
  return player;
}
