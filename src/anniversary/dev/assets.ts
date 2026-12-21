import type { DoodleName } from "../components/Doodle";
import { DOODLES } from "../lib/doodles";
import type { SvgAsset } from "./types";

// ─── SVG asset glob ─────────────────────────────────────────────────────────

const svgGlob = import.meta.glob("../elements/*.svg", {
  eager: true,
  import: "default",
}) as Record<string, string>;

export const SVG_ASSETS: SvgAsset[] = Object.entries(svgGlob).map(([path, url]) => {
  const filename = path.split("/").pop()!;
  const id = filename.replace(/\.svg$/, "");
  const label = id
    .replace(/_exact$/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return { id, filename, url, label };
});

export const DOODLE_NAMES = Object.keys(DOODLES) as DoodleName[];
