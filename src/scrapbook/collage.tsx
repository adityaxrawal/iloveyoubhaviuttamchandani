import type { CSSProperties } from "react";
import { heartPath } from "../anniversary/lib/rough";
import { tornPolygon } from "../anniversary/lib/torn";
import { Ink } from "./ink";
import { PEN } from "./pens";
import c from "./collage.module.css";

/*
 * The collage pieces, drawn to one art direction:
 *
 *   paper  cream stock, kraft and old newsprint, always torn by hand,
 *          layered so pieces sit on each other rather than float apart
 *   ink    one red ballpoint (#AB1223) for every mark, note and doodle,
 *          and the same pen draws over the paper to tie pieces together
 *   type   one handwriting (Gochi Hand), one script (Yellowtail) for the
 *          title, and real newspaper serifs on the clipping only
 */

/* ------------------------------------------------------------------ */
/* Torn paper the pieces are grouped on                                */
/* ------------------------------------------------------------------ */

export function PaperSheet({
  tone,
  seed,
  ratio,
}: {
  tone: "kraft" | "grid" | "cream";
  seed: number;
  /** width / height */
  ratio: number;
}) {
  return (
    <div
      className={`${c.sheet} ${c[`sheet_${tone}`]}`}
      style={{ aspectRatio: ratio, clipPath: tornPolygon(seed, 14, 1.1) } as CSSProperties}
      aria-hidden="true"
    />
  );
}

/* ------------------------------------------------------------------ */
/* Hand-lettered title; stars are drawn round it when the letter says  */
/* "even the stars couldn't compare"                                   */
/* ------------------------------------------------------------------ */

function star(cx: number, cy: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : r;
    return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
}

export function TitleLettering({ stars }: { stars: boolean }) {
  return (
    <div className={c.title} data-stars={stars ? "true" : undefined}>
      <p className={c.titleWords}>
        you <span>&amp;</span> me
      </p>
      <Ink
        id="title-underline"
        box="0 0 300 60"
        className={c.titleUnderline}
        draw
        pen={{ ...PEN, strokeWidth: 2.6, wobble: 1.2 }}
        parts={[{ d: "M18 22C80 14 170 12 262 18C210 22 120 30 70 38C120 36 190 34 236 40" }]}
      />
      <Ink
        id="title-hearts"
        box="0 0 300 120"
        className={c.titleHearts}
        draw
        pen={{ ...PEN, strokeWidth: 2, wobble: 1.4 }}
        parts={[{ d: heartPath(282, 28, 22, 20) }, { d: heartPath(12, 86, 14, 13) }]}
      />
      {stars && (
        <Ink
          id="title-stars"
          box="0 0 300 120"
          className={c.titleStars}
          draw
          pen={{ ...PEN, strokeWidth: 1.8, wobble: 1.6 }}
          parts={[
            { d: star(26, 18, 12) },
            { d: star(232, 8, 8) },
            { d: star(292, 92, 10) },
            { d: star(150, 112, 7) },
            { d: "M60 6l3 7M240 106l4 6M8 52l6 2" },
          ]}
        />
      )}
      <p className={c.titleNote}>written in the stars</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The newspaper clipping                                              */
/* ------------------------------------------------------------------ */

export function Newsprint() {
  return (
    <div className={c.newsWrap}>
      <article className={c.news} style={{ clipPath: tornPolygon(7, 16, 1.3) }}>
        <header className={c.newsHead}>
          <p className={c.newsMeta}>
            <span>Vol. I &middot; No. 1</span>
            <span>Late edition</span>
            <span>Price: one kiss</span>
          </p>
          <p className={c.newsMast}>The Daily Heart</p>
          <p className={c.newsRule} />
        </header>

        <h3 className={c.newsHeadline}>
          Local boy still
          <br />
          <em>
            hopelessly
            <Ink
              id="news-circle"
              box="0 0 200 70"
              className={c.newsCircle}
              draw
              pen={{ ...PEN, strokeWidth: 2.4, wobble: 1 }}
              parts={[{ d: "M28 18C60 2 170 4 188 26 202 46 150 64 94 64 34 64 2 50 12 32 18 20 40 12 62 10" }]}
            />
          </em>{" "}
          in love
        </h3>
        <p className={c.newsDeck}>Experts baffled. No cure expected, none requested.</p>

        <div className={c.newsCols}>
          <figure className={c.newsPhoto}>
            <img src="/scrapbook/illustrations/news.jpg" alt="" draggable={false} />
            <figcaption>The couple, pictured, refusing to stop smiling.</figcaption>
          </figure>
          <p>
            <b>CITY</b> &mdash; Sources close to the couple confirm he smiles at his phone every time she
            texts. Friends report he now says &ldquo;we&rdquo; where he used to say &ldquo;I&rdquo;.
          </p>
          <p>
            Doctors have examined the case and found no known cure. He has not asked for one. More on page
            &hearts;.
          </p>
        </div>
      </article>

      <span className={c.newsNote}>100% true</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* A real-looking matchbox, drawer pulled out, one match already used  */
/* ------------------------------------------------------------------ */

export function MatchboxReal() {
  return (
    <div className={c.match}>
      <div className={c.matchTray} aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={c.matchStick} style={{ "--i": i } as CSSProperties} />
        ))}
      </div>
      <div className={c.matchSleeve}>
        <span className={c.matchStrike} aria-hidden="true" />
        <div className={c.matchLabel}>
          <span className={c.matchSmall}>you&rsquo;re my</span>
          <svg viewBox="0 0 40 46" className={c.matchFlame} aria-hidden="true">
            <path d="M20 44C8 44 2 36 4 26 6 18 12 14 14 6c4 6 2 12 8 16 2-6 6-8 6-14 8 8 12 16 10 24-2 8-8 12-18 12Z" fill="#ab1223" />
            <path d={heartPath(20, 33, 13, 11)} fill="#fbf3e6" />
          </svg>
          <span className={c.matchBig}>Perfect</span>
          <span className={c.matchBig}>Match</span>
          <span className={c.matchRule} />
          <span className={c.matchTiny}>safety matches &middot; strike with care &middot; 50</span>
        </div>
      </div>
      <span className={c.burnt} aria-hidden="true" />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pen marks drawn straight on the page, linking the pieces            */
/* ------------------------------------------------------------------ */

/** A thin string of small hearts across the top, and a few clean pen
 *  lines that lead the eye from one group of pieces to the next. Plain
 *  paths rather than sketched ones, so they stay crisp at page size. */
const GARLAND_PTS = Array.from({ length: 9 }, (_, i) => ({ x: 70 + i * 120, y: 34 + Math.sin((i / 8) * Math.PI) * 14 }));

export function PenMarks() {
  const string = GARLAND_PTS.map((p, i) => {
    if (!i) return `M${p.x} ${p.y}`;
    const q = GARLAND_PTS[i - 1];
    return `Q${(q.x + p.x) / 2} ${(q.y + p.y) / 2 + 12} ${p.x} ${p.y}`;
  }).join("");
  const lines = [
    { d: string, w: 1.4 },
    /* title to the first photo */
    { d: "M440 132C478 150 480 186 452 204", w: 2 },
    { d: "M444 190 450 206 466 200", w: 2 },
    /* the clipping's corner down to the second photo */
    { d: "M1500 410C1520 440 1506 470 1480 480", w: 2 },
    { d: "M1488 468 1478 482 1494 488", w: 2 },
  ];
  return (
    <div className={c.marks} aria-hidden="true">
      <svg viewBox="0 0 1600 900" className={c.marksSvg} data-draw="true" fill="none" strokeLinecap="round" strokeLinejoin="round">
        {lines.map((l, i) => (
          <path key={i} d={l.d} stroke="currentColor" strokeWidth={l.w} pathLength={1} style={{ "--i": i } as CSSProperties} />
        ))}
        {GARLAND_PTS.slice(1, -1).map((p, i) => (
          <path
            key={`h${i}`}
            d={heartPath(p.x, p.y + 16, 15, 14)}
            fill={i % 2 ? "#e88aa0" : "currentColor"}
            stroke="none"
            className={c.garlandHeart}
            style={{ "--i": i } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}
