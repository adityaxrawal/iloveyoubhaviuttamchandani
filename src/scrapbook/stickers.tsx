import type { CSSProperties, ReactNode } from "react";
import t from "./stickers.module.css";

/*
 * Paper stickers stuck on the page. Most are cut from the sticker sheet
 * Aditya shared; the felted hearts and the hug couple sit beside them
 * (see public/scrapbook/art/CREDITS.md).
 */

export type StickerName =
  | "favorite-person"
  | "painted-heart"
  | "happy-place-heart"
  | "heart-stamp"
  | "teddy-hug"
  | "love-envelope"
  | "lucky-label"
  | "quote-kraft"
  | "want-you-note"
  | "fuzzy-heart"
  | "fuzzy-heart-2"
  | "hug-couple";

const ART: readonly string[] = ["fuzzy-heart", "fuzzy-heart-2", "hug-couple"];

const srcOf = (name: StickerName) =>
  ART.includes(name) ? `/scrapbook/art/${name}.png` : `/scrapbook/sheet/${name}.png`;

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
      <img src={srcOf(name)} alt="" draggable={false} className={t.art} />
      {tag && (
        <p className={t.tag} data-side={tagSide} style={{ "--tilt": `${tagTilt}deg` } as CSSProperties}>
          {tag}
        </p>
      )}
    </div>
  );
}

/** Two felted red hearts, one tucked behind the other. */
export function FeltHearts({ tag }: { tag?: ReactNode }) {
  return (
    <div className={t.felt}>
      <img src={srcOf("fuzzy-heart-2")} alt="" draggable={false} className={`${t.art} ${t.feltBack}`} />
      <img src={srcOf("fuzzy-heart")} alt="" draggable={false} className={`${t.art} ${t.feltFront}`} />
      {tag && (
        <p className={t.tag} data-side="bottom" style={{ "--tilt": "3deg" } as CSSProperties}>
          {tag}
        </p>
      )}
    </div>
  );
}

/** A kraft envelope with a paper heart; tap it and the hug note slides out. */
export function HugLetterSticker({ open }: { open: boolean }) {
  return (
    <div className={t.hug} data-open={open ? "true" : undefined}>
      <div className={t.hugNote}>
        <p>consider this a really long, really tight hug.</p>
        <span>squeeze ♥</span>
      </div>
      <img src={srcOf("love-envelope")} alt="" draggable={false} className={t.art} />
      <p className={t.tag} data-side="bottom" style={{ "--tilt": "-3deg" } as CSSProperties}>
        open when you need a hug
      </p>
      <span className={t.hugTap}>{open ? "tap to close" : "tap me"}</span>
    </div>
  );
}
