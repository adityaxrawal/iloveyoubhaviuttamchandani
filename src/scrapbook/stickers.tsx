import type { CSSProperties, ReactNode } from "react";
import t from "./stickers.module.css";

/*
 * Vintage die-cut valentines stuck on the page like stickers. The scans are
 * public domain (see public/scrapbook/vintage/CREDITS.md), cut out with a
 * white sticker edge.
 */

export type VintageName =
  | "floral-heart"
  | "silhouette-heart"
  | "hearts-gift"
  | "cupid-postman"
  | "cherub-banner"
  | "forget-me-not";

/** Pieces made for this page (felted hearts), kept beside the vintage scans. */
export type ArtName = "fuzzy-heart" | "fuzzy-heart-2" | "hug-couple";

const ART: readonly string[] = ["fuzzy-heart", "fuzzy-heart-2", "hug-couple"];

const srcOf = (name: VintageName | ArtName) =>
  ART.includes(name) ? `/scrapbook/art/${name}.png` : `/scrapbook/vintage/${name}.png`;

export function Sticker({
  name,
  tag,
  tagSide = "bottom",
  tagTilt = -4,
}: {
  name: VintageName | ArtName;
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

/** Cupid with his trunk of hearts; tap him and the hug note slides out. */
export function HugLetterSticker({ open }: { open: boolean }) {
  return (
    <div className={t.hug} data-open={open ? "true" : undefined}>
      <div className={t.hugNote}>
        <p>consider this a really long, really tight hug.</p>
        <span>squeeze ♥</span>
      </div>
      <img src="/scrapbook/vintage/cupid-postman.png" alt="" draggable={false} className={t.art} />
      <p className={t.tag} data-side="bottom" style={{ "--tilt": "-3deg" } as CSSProperties}>
        open when you need a hug
      </p>
      <span className={t.hugTap}>{open ? "tap to close" : "tap me"}</span>
    </div>
  );
}
