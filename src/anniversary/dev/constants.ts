// ─── Constants ──────────────────────────────────────────────────────────────

const isMac = typeof navigator !== "undefined" && /Mac|iPod|iPhone|iPad/.test(navigator.userAgent);
export const CMD_KEY = isMac ? "⌘" : "Ctrl";

export type EditorShortcut = {
  id: string;
  category: string;
  keys: string[];
  action: string;
  description: string;
};

export const SHORTCUTS: EditorShortcut[] = [
  { id: "select", category: "Selection", keys: ["Click"], action: "Select", description: "Select an element on the canvas" },
  { id: "deselect", category: "Selection", keys: ["Esc"], action: "Deselect", description: "Clear the current selection" },
  { id: "move", category: "Movement", keys: ["↑ ↓ ← →"], action: "Move (1%)", description: "Move the selected item" },
  { id: "move-fast", category: "Movement", keys: ["⇧", "+", "Arrows"], action: "Move fast (5%)", description: "Move the selected item by a larger distance" },
  { id: "rotate-q", category: "Movement", keys: ["Q"], action: "Rotate Right (1°)", description: "Rotate the selected item clockwise" },
  { id: "rotate-e", category: "Movement", keys: ["E"], action: "Rotate Left (1°)", description: "Rotate the selected item counter-clockwise" },
  { id: "rotate-fast", category: "Movement", keys: ["⇧", "+", "Q / E"], action: "Fast Rotate (15°)", description: "Rotate the selected item by a larger angle" },
  { id: "delete", category: "Object Editing", keys: ["Del", "/", "Backspace"], action: "Delete", description: "Remove the selected item" },
  { id: "duplicate", category: "Object Editing", keys: [CMD_KEY, "D"], action: "Duplicate", description: "Create another copy of the selected item" },
  { id: "lock", category: "Object Editing", keys: [CMD_KEY, "L"], action: "Lock/Unlock", description: "Protect an item from accidental changes" },
  { id: "rotate-snap", category: "Object Editing", keys: ["⇧", "+", "drag rotate"], action: "Rotate Snap", description: "Rotate the selected item in 15° increments" },
  { id: "resize-free", category: "Object Editing", keys: ["⇧", "+", "drag corner"], action: "Free Resize", description: "Resize the selected item without locking aspect ratio" },
  { id: "undo", category: "History", keys: [CMD_KEY, "Z"], action: "Undo", description: "Undo your last change" },
  { id: "redo", category: "History", keys: [CMD_KEY, "⇧", "Z"], action: "Redo", description: "Redo the change you just undid" },
  { id: "save", category: "Save", keys: [CMD_KEY, "S"], action: "Save", description: "Save the layout to source files" },
];

export const SECTION_BASE = "S1Anniversary";

export const DEVICES = [
  { label: 'MacBook Air 13" — 1512×817', w: 1512, h: 817 },
  { label: 'MacBook Pro 14" — 1512×982', w: 1512, h: 982 },
  { label: 'iPad Pro 11" — 834×1194', w: 834, h: 1194 },
  { label: 'iPhone 14 Pro — 390×844', w: 390, h: 844 },
] as const;

/** The CSS media query an edit is saved under for a device of this width. */
export function mediaQueryFor(width: number): string {
  return width <= 767 ? "(max-width: 767px)" : "(min-width: 768px)";
}

export const SCENES = [
  { id: "S1Anniversary", label: "Scene 1 — Hero" },
  { id: "S2NightWeMet", label: "Scene 2 — Night We Met" },
  { id: "S3Timeline", label: "Scene 3 — Timeline" },
  { id: "S4Memories", label: "Scene 4 — Memories" },
  { id: "S5Reasons", label: "Scene 5 — Reasons" },
  { id: "S6Letter", label: "Scene 6 — Letter" },
  { id: "S7Future", label: "Scene 7 — Future" },
] as const;

export const PALETTE = [
  "#a6141e", "#c2182a", "#f9b7bb", "#ffd700",
  "#8a672f", "#2f5a32", "#3b82f6", "#6b7280",
  "#111827", "#f7efe1",
];

export const NUDGE = 1;     // % per arrow key
export const NUDGE_BIG = 5; // % per shift+arrow
