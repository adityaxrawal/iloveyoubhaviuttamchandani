import styles from "./BirthdayCard.module.css";
import StickFigures from "../Charms/StickFigures/StickFigures";

/** Placeholder card with the same scalloped shell as PostCard. */
export default function BirthdayCard() {
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.cardContent}>
          <div className={styles.charmCenter}>
            <StickFigures />
          </div>
        </div>
      </div>
    </div>
  );
}
