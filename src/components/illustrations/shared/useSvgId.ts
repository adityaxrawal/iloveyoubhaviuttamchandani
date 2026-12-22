import { useId } from "react";

/**
 * A document-unique id for an SVG <defs> entry (filter, clipPath…), so two
 * copies of the same illustration on one page don't share definitions.
 */
export function useSvgId(prefix: string): string {
  return `${prefix}-${useId().replace(/:/g, "")}`;
}
