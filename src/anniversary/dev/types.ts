// ─── Types mirroring vite-plugins/layout-save.ts ────────────────────────────

export interface Edit {
  base: string;
  local: string;
  media?: string | null;
  decls: Record<string, string>;
}

export interface CustomItem {
  id: string;
  base: string;
  local: string;
  type: "doodle" | "svg-element" | "text";
  doodleName?: string;
  svgSrc?: string;
  size?: number;
  color?: string;
  text?: string;
  fontSize?: number;
  bold?: boolean;
  position?: { left?: string; top?: string; rotate?: string; scale?: string };
}

export interface DeletedItem {
  base: string;
  local: string;
  id?: string;
}

export interface TextUpdate {
  base: string;
  local: string;
  text: string;
}

// ─── Editor-internal types ──────────────────────────────────────────────────

export type Tab = "inspector" | "layers" | "library" | "shortcuts";
export type LibTab = "doodles" | "elements" | "text";

export interface Selection {
  base: string;
  local: string;
  el: HTMLElement;
}

export interface PendingEdit {
  base: string;
  local: string;
  media: string;
  decls: Record<string, string>;
  textContent?: string;
}

export type DragKind =
  | "move"
  | "resize-nw"
  | "resize-ne"
  | "resize-se"
  | "resize-sw"
  | "resize-n"
  | "resize-s"
  | "resize-e"
  | "resize-w"
  | "rotate";

export interface DragState {
  kind: DragKind;
  pointerId: number;
  startX: number;
  startY: number;
  startLeftPct: number;
  startTopPct: number;
  startW: number;
  startH: number;
  startRotation: number;
  centerX: number;   // parent-frame viewport px (for rotation pivot)
  centerY: number;
  containerW: number;
  containerH: number;
  zoom: number;
  selection: Selection;
}

export interface LayerEntry {
  el: HTMLElement;
  base: string;
  local: string;
}

export interface SvgAsset {
  id: string;
  filename: string;
  url: string;
  label: string;
}
