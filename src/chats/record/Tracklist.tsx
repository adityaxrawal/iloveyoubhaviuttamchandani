import { useEffect, useState } from "react";
import styles from "./Tracklist.module.css";

const TRACKS = [
  { id: "track-1", title: "After Eleven" },
  { id: "track-2", title: "No Skips" },
  { id: "track-3", title: "Duet" },
  { id: "track-4", title: "Our Words" },
  { id: "track-5", title: "Hidden Track" },
];

/** The back of the sleeve: side A's tracks down the right edge, the one playing lit. */
export default function Tracklist({ onJump }: { onJump: (id: string) => void }) {
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const { id } of [...TRACKS, { id: "outro" }]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <nav className={styles.list} aria-label="Tracks">
      <span className={styles.side}>Side A</span>
      <ol>
        {TRACKS.map((t, i) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onJump(t.id)}
              aria-current={current === t.id ? "true" : undefined}
            >
              <span className={styles.no}>{String(i + 1).padStart(2, "0")}</span>
              <span className={styles.title}>{t.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
