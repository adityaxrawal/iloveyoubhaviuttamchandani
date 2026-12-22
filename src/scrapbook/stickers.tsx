import type { CSSProperties, ReactNode } from "react";
import t from "./stickers.module.css";

/*
 * Glossy die-cut stickers stuck on the page. The art is Microsoft's Fluent
 * Emoji 3D set (MIT licence; see public/scrapbook/stickers/CREDITS.md),
 * recoloured toward the page's red and given a white sticker edge.
 */

export type StickerName =
  | "heart_with_ribbon"
  | "heart_on_fire"
  | "love_letter"
  | "ribbon"
  | "rose"
  | "teddy_bear"
  | "sparkles";

export function Sticker({
  name,
  tag,
  tagSide = "bottom",
  tagTilt = -4,
}: {
  name: StickerName;
  /** A handwritten paper tag stuck beside the sticker. */
  tag?: ReactNode;
  tagSide?: "bottom" | "top";
  tagTilt?: number;
}) {
  return (
    <div className={t.sticker}>
      <img src={`/scrapbook/stickers/${name}.png`} alt="" draggable={false} className={t.art} />
      {tag && (
        <p className={t.tag} data-side={tagSide} style={{ "--tilt": `${tagTilt}deg` } as CSSProperties}>
          {tag}
        </p>
      )}
    </div>
  );
}

/** The love-letter sticker; tap it and the hug note slides out. */
export function HugLetterSticker({ open }: { open: boolean }) {
  return (
    <div className={t.hug} data-open={open ? "true" : undefined}>
      <div className={t.hugNote}>
        <p>consider this a really long, really tight hug.</p>
        <span>squeeze ♥</span>
      </div>
      <img src="/scrapbook/stickers/love_letter.png" alt="" draggable={false} className={t.art} />
      <p className={t.tag} data-side="bottom" style={{ "--tilt": "-3deg" } as CSSProperties}>
        open when you need a hug
      </p>
      <span className={t.hugTap}>{open ? "tap to close" : "tap me"}</span>
    </div>
  );
}
