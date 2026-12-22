import { createContext, useContext } from "react";

export interface Player {
  /** Whether the song is playing right now. */
  playing: boolean;
  /** 0 to 100. */
  volume: number;
  /** False when no song file is in the audio folder. */
  available: boolean;
  toggle: () => void;
  /**
   * Start the song for the record's needle drop. It does nothing if the
   * reader stopped the song themselves. Browsers only allow sound after the
   * reader has tapped or pressed a key, so until then it waits, and
   * `waiting` says so.
   */
  autoplay: () => void;
  /** True while the needle has dropped but the browser is waiting for a tap. */
  waiting: boolean;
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
