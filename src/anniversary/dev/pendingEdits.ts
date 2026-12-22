import type { PendingEdit } from "./types";

interface EditTarget {
  base: string;
  local: string;
}

export interface PendingPatch {
  /** CSS declarations to set, merged over any already pending. */
  decls?: Record<string, string>;
  /** New text for a text element. Left as it was when omitted. */
  textContent?: string;
}

/** Key of one element's edits for one media query. */
export function editKey(base: string, local: string, media: string): string {
  return `${base}:${local}:${media}`;
}

/**
 * Returns a copy of `edits` with `patch` merged into the target's entry.
 * Earlier declarations and pending text are kept unless the patch replaces them.
 */
export function mergePendingEdit(
  edits: ReadonlyMap<string, PendingEdit>,
  { base, local }: EditTarget,
  media: string,
  patch: PendingPatch,
): Map<string, PendingEdit> {
  const key = editKey(base, local, media);
  const prev = edits.get(key);
  const next = new Map(edits);
  next.set(key, {
    media,
    base,
    local,
    decls: { ...(prev?.decls ?? {}), ...(patch.decls ?? {}) },
    textContent: patch.textContent !== undefined ? patch.textContent : prev?.textContent,
  });
  return next;
}
