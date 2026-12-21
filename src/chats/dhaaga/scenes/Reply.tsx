import page from "../dhaaga.module.css";
import styles from "./Reply.module.css";

/** How long a message waited for an answer: about twelve seconds. */
export default function Reply({ seconds }: { seconds: number }) {
  return (
    <section className={styles.scene} aria-labelledby="reply-title">
      <span className={page.anchor} data-thread="" style={{ left: "97%", top: "5%" }} />
      <span className={page.anchor} data-thread="" style={{ left: "97%", top: "100%" }} />
      <h2 id="reply-title" className={styles.title}>
        <span className={`${page.display} ${styles.number}`}>{seconds}</span>
        <span className={styles.unit}>second</span>
      </h2>
      <div className={styles.line} aria-hidden="true">
        <i className={styles.dot} />
        <i className={styles.dotBack} />
      </div>
      <p className={page.note}>
        Bas itna intezaar, ek message se uske jawab tak. Aadhe baar toh usse bhi kam.
      </p>
    </section>
  );
}
