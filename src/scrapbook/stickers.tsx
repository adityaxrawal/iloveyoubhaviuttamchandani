import type { CSSProperties, ReactNode } from "react";
import t from "./stickers.module.css";

/*
 * Paper stickers stuck on the page. Most are cut from the sticker sheet
 * Aditya shared (see public/scrapbook/art/CREDITS.md).
 */

export type StickerName =
  | "camera"
  | "monkeys"
  | "my-man"
  | "soulmate"
  | "stars-scars"
  | "sunflowers"
  | "sunshine"
  | "teddy-photo"
  | "truly-love"
  | "you-are-loved"
  | "love-envelope";

const srcOf = (name: StickerName) => `/scrapbook/sheet/${name}.png`;

/** A slip of paper with a few handwritten words, stuck by a piece. */
export function PaperTag({
  children,
  side = "bottom",
  tilt = -4,
}: {
  children: ReactNode;
  side?: "bottom" | "top";
  tilt?: number;
}) {
  return (
    <p className={t.tag} data-side={side} style={{ "--tilt": `${tilt}deg` } as CSSProperties}>
      {children}
    </p>
  );
}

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
        <PaperTag side={tagSide} tilt={tagTilt}>
          {tag}
        </PaperTag>
      )}
    </div>
  );
}

/** The camera sticker with one of our photos in its screen. */
export function CameraSticker({ src, alt }: { src: string; alt: string }) {
  return (
    <div className={t.camera}>
      <img src={src} alt={alt} draggable={false} className={t.cameraShot} />
      <img src={srcOf("camera")} alt="" draggable={false} className={t.art} />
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
      <PaperTag tilt={-3}>open when you need a hug</PaperTag>
      <span className={t.hugTap}>{open ? "tap to close" : "tap me"}</span>
    </div>
  );
}
