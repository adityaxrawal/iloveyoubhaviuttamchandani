import { Fragment, useRef, type ReactNode } from "react";
import styles from "./BU.module.css";
import { useScrollColor, type ScrollColorSection } from "../hooks/useScrollColor";
import BirthdayCard from "./BirthdayCard/BirthdayCard";
import Messages from "./Messages/Messages";
import LoveCard from "./LoveCard/LoveCard";
import Footer from "./Footer/Footer";
import PostCard from "./PostCard/PostCard";

interface LetterSection extends ScrollColorSection {
  /** Hidden sections keep their place and color, ready to switch back on. */
  visible: boolean;
  content: ReactNode;
}

const SECTIONS: readonly LetterSection[] = [
  { id: "birthday-card", color: "#FFB6C1", visible: false, content: <BirthdayCard /> },
  {
    id: "text-one",
    color: "#E897A9",
    visible: false,
    content: (
      <Messages
        id="text-one"
        heading="A few words from the heart..."
        body="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam."
      />
    ),
  },
  { id: "love-card", color: "#D0637C", visible: false, content: <LoveCard /> },
  {
    id: "text-two",
    color: "#B32244",
    visible: false,
    content: (
      <Messages
        id="text-two"
        heading="And then, there was you..."
        body="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur."
      />
    ),
  },
  { id: "postcards", color: "#8B1A2F", visible: true, content: <PostCard id="postcards" /> },
  { id: "footer", color: "#8B1A2F", visible: false, content: <Footer /> },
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
      {SECTIONS.filter((section) => section.visible).map((section) => (
        <Fragment key={section.id}>{section.content}</Fragment>
      ))}
    </div>
  );
}
