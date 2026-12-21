import { useRef } from "react";
import styles from "./BU.module.css";
import { useScrollColor, type ScrollColorSection } from "../hooks/useScrollColor";
import PostCard from "./PostCard/PostCard";

/**
 * Scroll colors for every section of the letter, in page order. Only the
 * postcard is shown right now. BirthdayCard, Messages, LoveCard and Footer
 * sit in this folder, switched off; import and render them here to bring
 * them back.
 */
const SECTIONS: readonly ScrollColorSection[] = [
  { id: "birthday-card", color: "#FFB6C1" },
  { id: "text-one", color: "#E897A9" },
  { id: "love-card", color: "#D0637C" },
  { id: "text-two", color: "#B32244" },
  { id: "postcards", color: "#8B1A2F" },
  { id: "footer", color: "#8B1A2F" },
];

/**
 * The love letter page: a scroll-driven sequence of sections whose
 * background color follows the section in view.
 */
export default function MyLoveBhavi() {
  const rootRef = useRef<HTMLDivElement>(null);
  useScrollColor(rootRef, SECTIONS);

  return (
    <div ref={rootRef} className={styles.rootWrapper}>
      <PostCard id="postcards" />
    </div>
  );
}
