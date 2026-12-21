import { useEffect, type RefObject } from "react";

export interface ScrollColorSection {
  /** DOM id of the section element on the page. */
  id: string;
  /** Background color while the middle of the viewport is inside it. */
  color: string;
}

/**
 * Sets the container's background to the color of the section that the
 * middle of the viewport is currently in. Falls back to the first color.
 */
export function useScrollColor(
  containerRef: RefObject<HTMLElement | null>,
  sections: readonly ScrollColorSection[],
) {
  useEffect(() => {
    if (sections.length === 0) return;

    const handleScroll = () => {
      const container = containerRef.current;
      if (!container) return;

      const scrollPosition = window.scrollY + window.innerHeight / 2;
      const active = sections.find(({ id }) => {
        const element = document.getElementById(id);
        if (!element) return false;
        const { offsetTop, offsetHeight } = element;
        return scrollPosition >= offsetTop && scrollPosition <= offsetTop + offsetHeight;
      });

      container.style.backgroundColor = (active ?? sections[0]).color;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [containerRef, sections]);
}
