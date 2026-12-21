import type { ReactNode } from "react";
import page from "../almanac.module.css";

interface ChapterProps {
  /** Roman numeral; the chapters are read in order. */
  numeral: string;
  title: string;
  children: ReactNode;
  figure: ReactNode;
  /** Put the figure on the left on wide screens. */
  flip?: boolean;
  id?: string;
}

/** A chapter of the almanac: a short passage beside its figure. */
export default function Chapter({ numeral, title, children, figure, flip, id }: ChapterProps) {
  const headingId = id ? `${id}-title` : undefined;
  return (
    <section className={`${page.chapter} ${flip ? page.flip : ""}`} aria-labelledby={headingId}>
      <div className={page.prose}>
        <span className={page.numeral} aria-hidden="true">
          {numeral}
        </span>
        <h2 className={page.title} id={headingId}>
          {title}
        </h2>
        {children}
      </div>
      <figure className={page.figure}>{figure}</figure>
    </section>
  );
}
