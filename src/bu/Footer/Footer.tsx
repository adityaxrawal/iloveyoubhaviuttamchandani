import styles from "./Footer.module.css";
import ILY from "../Charms/ILY/ILY";

/** Closing section: the cut-out "i love you" on the maroon background. */
export default function Footer() {
  return (
    <section id="footer" className={styles.section}>
      <div className={styles.footerSectionContent}>
        <ILY />
      </div>
    </section>
  );
}
