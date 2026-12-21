import styles from "./Messages.module.css";

interface MessagesProps {
  id: string;
  heading: string;
  body: string;
}

/** A heading and a paragraph, used between the cards. */
export default function Messages({ id, heading, body }: MessagesProps) {
  return (
    <section id={id} className={styles.section}>
      <div className={styles.textSectionContent}>
        <h2 className={styles.textHeading}>{heading}</h2>
        <p className={styles.textBody}>{body}</p>
      </div>
    </section>
  );
}
