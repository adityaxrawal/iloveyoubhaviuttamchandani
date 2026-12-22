import type { CSSProperties } from "react";
import { usePlayer } from "./playerContext";
import styles from "./MiniPlayer.module.css";

/** The song's own little player, always in the corner: play, pause and a volume fader. */
export default function MiniPlayer() {
  const player = usePlayer();
  if (!player.available) return null;
  return (
    <aside className={styles.player} aria-label="Our song">
      <button
        type="button"
        className={styles.disc}
        data-playing={player.playing || undefined}
        onClick={player.toggle}
        aria-label={player.playing ? "Pause our song" : "Play our song"}
      >
        <span className={styles.icon} aria-hidden="true">
          {player.playing ? "❚❚" : "▶"}
        </span>
      </button>
      <div className={styles.info}>
        <span className={styles.song}>Ek Din Aap</span>
        <label className={styles.fader}>
          <span className={styles.srOnly}>Volume</span>
          <input
            type="range"
            min={0}
            max={100}
            value={player.volume}
            onChange={(e) => player.setVolume(Number(e.target.value))}
            style={{ "--level": `${player.volume}%` } as CSSProperties}
          />
          <span className={styles.level}>{player.volume}</span>
        </label>
      </div>
    </aside>
  );
}
