import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import PostCard from "../bu/PostCard/PostCard";
import { Newsprint, PaperSheet, TitleLettering } from "./collage";
import { CameraSticker, HugLetterSticker, Sticker } from "./stickers";
import { PrintStack } from "./prints";
import {
  Kiss,
  PhotoStrip,
  Polaroid,
  ReadMe,
  SquiggleHeart,
  Tape,
  TornNote,
} from "./pieces";
import {
  CursorTrail,
  DreamSparkles,
  GiftBox,
  HeartBurst,
  HouseDoodle,
  IntroEnvelope,
  LetterSeal,
  RedString,
  ShootingStar,
  TrueLoveStamp,
} from "./moments";
import m from "./moments.module.css";
import s from "./scrapbook.module.css";

/*
 * The letter, written for this page as a love letter. As each line that
 * matters is written, something on the page answers it (see moments.tsx).
 */
const LETTER = `The day you entered my life, it felt like a dream. A woman so charming, so kind, so beautiful, with a personality so unique that even the stars couldn't compare.
You made me realize that yes, true love does exist. And with you, baby, it feels like we've been together since past of the past lives, like my soul already knew yours before we ever met.
You are the most important person in my world. The one I want to tell everything to. The one whose laugh feels like home. The one I'd choose again, in every lifetime, without a second thought.
You didn't just walk into my life, you completed it. And every single day with you feels like a gift I never want to stop unwrapping.
I love you, Bhavi. In this life and every one after it; you're the most beautiful soul I've ever known.`;

type Moment = "dream" | "stars" | "truelove" | "pastlives" | "home" | "lifetime" | "gift" | "end";

/** The line in the letter each moment waits for. */
const CUES: { key: Moment; phrase: string }[] = [
  { key: "dream", phrase: "it felt like a dream" },
  { key: "stars", phrase: "even the stars couldn't compare" },
  { key: "truelove", phrase: "true love does exist" },
  { key: "pastlives", phrase: "since past of the past lives" },
  { key: "home", phrase: "whose laugh feels like home" },
  { key: "lifetime", phrase: "in every lifetime" },
  { key: "gift", phrase: "a gift I never want to stop unwrapping" },
  { key: "end", phrase: "the most beautiful soul I've ever known." },
];
const CUE_ENDS = CUES.map((c) => ({ key: c.key, at: LETTER.indexOf(c.phrase) + c.phrase.length }));
const HIGHLIGHTS = CUES.filter((c) => c.key !== "end").map((c) => c.phrase).concat("I love you, Bhavi.");

/* The couple illustrations Aditya picked, as two stacks of prints. */
const COUPLE_TALL = ["laptop", "lap-hug", "forehead", "shoulder"].map((n) => `/scrapbook/art/couple-${n}.jpg`);
const COUPLE_SQUARE = ["cheek", "squeeze", "sweater"].map((n) => `/scrapbook/art/couple-${n}.jpg`);

interface Ctx {
  envelopeOpen: boolean;
  flipped: ReadonlySet<string>;
  /** How many times each stack of prints has been tapped. */
  decks: Readonly<Record<string, number>>;
  moments: ReadonlySet<Moment>;
}

/*
 * Layout
 * ------
 * Wide screens: everything is placed on a 1600 x 900 design stage that is
 * scaled to fit the window, so the collage keeps the same composition on
 * every laptop and monitor. The letter takes the middle third (about x 560
 * to 1040); the pieces fill the side columns without crowding it.
 *
 * Tall screens (phones): the stage fills the screen and positions are in
 * percent of it. Only the pieces with a `phone` spot are shown, around the
 * top and bottom edges of the letter.
 */

const STAGE_W = 1600;
const STAGE_H = 900;

/** Wide-screen spot, in design pixels: centre x, centre y, width, tilt. */
interface Spot {
  x: number;
  y: number;
  w: number;
  r: number;
}

/** Phone spot, in percent of the screen: centre x, centre y, width, tilt. */
type PhoneSpot = Spot;

interface PieceSpec {
  id: string;
  desk: Spot;
  phone?: PhoneSpot;
  /** How far it drifts with the pointer; bigger feels closer. */
  depth?: number;
  /** Stacking order to start with. */
  z?: number;
  /** Doodles drawn straight on the page can't be picked up. */
  fixed?: boolean;
  /** Drawn on the page in pen: no paper shadow under it. */
  flat?: boolean;
  tap?: "envelope" | "flip" | "next";
  render: (ctx: Ctx) => ReactNode;
}

const PIECES: PieceSpec[] = [
  /* ================= left: photos on kraft, the heart note ================= */
  {
    id: "sheet-left",
    desk: { x: 272, y: 352, w: 430, r: -3 },
    depth: 0.3,
    z: 1,
    fixed: true,
    render: () => <PaperSheet tone="kraft" seed={5} ratio={1.3} />,
  },
  {
    id: "title",
    desk: { x: 262, y: 104, w: 300, r: -2 },
    phone: { x: 50, y: 6, w: 44, r: -2 },
    depth: 0.6,
    z: 2,
    fixed: true,
    render: ({ moments }) => <TitleLettering stars={moments.has("stars")} />,
  },
  {
    id: "polaroid-1",
    desk: { x: 200, y: 340, w: 246, r: -5 },
    phone: { x: 14, y: 13, w: 22, r: -8 },
    depth: 1.2,
    z: 4,
    tap: "flip",
    render: ({ flipped }) => (
      <Polaroid
        src="/anniversary/photo-1.jpg"
        alt="Us, close together"
        caption="you & me ♡"
        tapeAngle={-7}
        scribble
        flipped={flipped.has("polaroid-1")}
        back={
          <>
            <p>if i could keep one moment forever, i&rsquo;d keep this one.</p>
            <p className={s.sign}>~ A</p>
          </>
        }
      />
    ),
  },
  {
    id: "strip",
    desk: { x: 444, y: 376, w: 112, r: 6 },
    depth: 1.1,
    z: 3,
    render: () => (
      <PhotoStrip srcs={["/anniversary/film-1.jpg", "/anniversary/film-2.jpg", "/anniversary/film-3.jpg"]} />
    ),
  },
  {
    id: "matchbox",
    desk: { x: 323, y: 629, w: 118, r: 6 },
    depth: 1,
    flat: true,
    render: () => <Sticker name="my-man" />,
  },
  {
    id: "couple-prints",
    desk: { x: 66, y: 496, w: 124, r: -5 },
    depth: 0.9,
    z: 4,
    flat: true,
    tap: "next",
    render: ({ decks }) => (
      <PrintStack srcs={COUPLE_TALL} top={decks["couple-prints"] ?? 0} tag={<>tied to you since past lives</>} />
    ),
  },
  {
    id: "house",
    desk: { x: 51, y: 839, w: 76, r: -3 },
    depth: 0.5,
    fixed: true,
    render: ({ moments }) => <HouseDoodle lit={moments.has("home")} />,
  },
  {
    id: "gift",
    desk: { x: 335, y: 737, w: 66, r: 4 },
    depth: 0.5,
    fixed: true,
    render: ({ moments }) => <GiftBox open={moments.has("gift")} />,
  },

  /* ================= right: the paper, a photo on grid paper, the envelope ================= */
  {
    id: "sheet-right",
    desk: { x: 1300, y: 640, w: 380, r: 3 },
    depth: 0.3,
    z: 1,
    fixed: true,
    render: () => <PaperSheet tone="grid" seed={12} ratio={1.22} />,
  },
  {
    id: "clipping",
    desk: { x: 1410, y: 198, w: 300, r: -2 },
    depth: 0.8,
    z: 3,
    render: () => <Newsprint />,
  },
  {
    id: "read-me",
    desk: { x: 1084, y: 300, w: 150, r: -3 },
    depth: 0.6,
    fixed: true,
    render: () => <ReadMe />,
  },
  {
    id: "polaroid-2",
    desk: { x: 1240, y: 427, w: 212, r: 5 },
    phone: { x: 86, y: 13, w: 21, r: 7 },
    depth: 1.2,
    z: 4,
    tap: "flip",
    render: ({ flipped }) => (
      <Polaroid
        src="/anniversary/photo-2.jpg"
        alt="Us, smiling by the lake"
        caption="my favourite view"
        tape="mint"
        tapeAngle={4}
        flipped={flipped.has("polaroid-2")}
        back={
          <>
            <p>the lake was pretty, they said. i wouldn&rsquo;t know. i was looking at you.</p>
            <p className={s.sign}>~ A</p>
          </>
        }
      />
    ),
  },
  {
    id: "crayon",
    desk: { x: 1143, y: 704, w: 214, r: -4 },
    depth: 1,
    z: 3,
    flat: true,
    render: () => <Sticker name="truly-love" />,
  },
  {
    id: "envelope",
    desk: { x: 1515, y: 604, w: 116, r: -4 },
    phone: { x: 79, y: 89, w: 24, r: -6 },
    depth: 1,
    z: 5,
    flat: true,
    tap: "envelope",
    render: ({ envelopeOpen }) => <HugLetterSticker open={envelopeOpen} />,
  },
  {
    id: "note-right",
    desk: { x: 1340, y: 751, w: 120, r: 4 },
    depth: 0.9,
    z: 6,
    render: () => (
      <TornNote seed={11}>
        <p>
          p.s. you look
          <br />
          really cute today
        </p>
      </TornNote>
    ),
  },
  {
    id: "sparkles",
    desk: { x: 478, y: 164, w: 118, r: 6 },
    phone: { x: 17, y: 90, w: 22, r: -6 },
    depth: 0.9,
    flat: true,
    render: () => <Sticker name="you-are-loved" />,
  },
  {
    id: "teddy",
    desk: { x: 448, y: 800, w: 128, r: -5 },
    depth: 0.9,
    flat: true,
    render: () => <Sticker name="monkeys" />,
  },
  {
    id: "rose",
    desk: { x: 1468, y: 788, w: 146, r: 5 },
    depth: 0.9,
    flat: true,
    render: () => <Sticker name="teddy-photo" />,
  },
  {
    id: "lucky",
    desk: { x: 482, y: 646, w: 196, r: -3 },
    depth: 0.8,
    flat: true,
    render: () => <Sticker name="stars-scars" />,
  },
  {
    id: "quote",
    desk: { x: 1123, y: 820, w: 196, r: -3 },
    depth: 0.8,
    flat: true,
    render: () => <Sticker name="sunshine" />,
  },
  {
    id: "want-you",
    desk: { x: 1447, y: 488, w: 104, r: 5 },
    depth: 0.8,
    flat: true,
    render: () => <Sticker name="sunflowers" />,
  },
  {
    id: "camera",
    desk: { x: 57, y: 50, w: 136, r: -10 },
    depth: 0.9,
    flat: true,
    render: () => <CameraSticker src="/anniversary/sunset.jpg" alt="A sunset we watched" />,
  },
  {
    id: "soulmate",
    desk: { x: 204, y: 839, w: 168, r: -3 },
    depth: 0.8,
    flat: true,
    render: () => <Sticker name="soulmate" />,
  },
  {
    id: "couple-squares",
    desk: { x: 74, y: 694, w: 104, r: 5 },
    depth: 0.8,
    flat: true,
    tap: "next",
    render: ({ decks }) => (
      <PrintStack srcs={COUPLE_SQUARE} top={decks["couple-squares"] ?? 0} ratio="1 / 1" tape="mint" tapeAngle={4} />
    ),
  },
  {
    id: "squiggle",
    desk: { x: 1054, y: 602, w: 50, r: 10 },
    depth: 0.4,
    fixed: true,
    render: () => <SquiggleHeart id="right" />,
  },
];

/* Card sizes the letter is designed at (see PostCard.module.css): the
   tall card holds the whole letter; the usual ones scroll as they type. */
const LETTER_TALL = { w: 528, h: 968 };
const LETTER_WIDE = { w: 484, h: 792 };
const LETTER_NARROW = { w: 320, h: 640 };
/** Below this, the tall card's writing gets too small to read. */
const MIN_TALL_SCALE = 0.72;

function useLetterFit(stageRef: RefObject<HTMLElement | null>) {
  const [fit, setFit] = useState<{ scale: number; mode: "tall" | "scroll" }>({
    scale: 0,
    mode: "tall",
  });
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => {
      const { width, height } = stage.getBoundingClientRect();
      const narrow = matchMedia("(max-width: 550px)").matches;
      const portrait = matchMedia("(orientation: portrait)").matches;
      // Wide: the letter's column is 30% of the stage and 88% of its height.
      const availW = width * (portrait ? 0.9 : 0.3);
      const availH = height * (portrait ? 0.66 : 0.88);
      const fitTo = (c: { w: number; h: number }) => Math.min(1.1, availW / c.w, availH / c.h);
      const tall = fitTo(LETTER_TALL);
      if (!narrow && !portrait && tall >= MIN_TALL_SCALE) setFit({ scale: tall, mode: "tall" });
      else setFit({ scale: fitTo(narrow ? LETTER_NARROW : LETTER_WIDE), mode: "scroll" });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [stageRef]);
  return fit;
}

function Piece({
  spec,
  index,
  stageRef,
  px,
  py,
  reduce,
  raise,
  onTap,
  children,
}: {
  spec: PieceSpec;
  index: number;
  stageRef: RefObject<HTMLElement | null>;
  px: MotionValue<number>;
  py: MotionValue<number>;
  reduce: boolean;
  raise: () => number;
  onTap?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const depth = spec.depth ?? 1;
  const x = useTransform(px, (v) => v * depth * 14);
  const y = useTransform(py, (v) => v * depth * 10);
  const { desk, phone } = spec;

  const vars = {
    "--x": `${(desk.x / STAGE_W) * 100}%`,
    "--y": `${(desk.y / STAGE_H) * 100}%`,
    "--w": (desk.w / STAGE_W) * 100,
    "--r": `${desk.r}deg`,
    "--z": spec.z ?? 3,
    "--px": `${phone?.x ?? 0}%`,
    "--py": `${phone?.y ?? 0}%`,
    "--pw": phone?.w ?? 0,
    "--pr": `${phone?.r ?? desk.r}deg`,
    "--sway-delay": `${-((index * 0.73) % 4)}s`,
    "--sway-dur": `${5.5 + (index % 4) * 0.9}s`,
  } as CSSProperties;

  // Pieces land one after another, a beat apart, while the letter types.
  const delay = 0.3 + index * 0.09;
  const spin = ((index * 47) % 24) - 12;

  return (
    <div
      ref={ref}
      className={s.piece}
      style={vars}
      data-phone={phone ? "show" : "hide"}
      data-tappable={onTap ? "true" : undefined}
      data-fixed={spec.fixed ? "true" : undefined}
      data-flat={spec.flat ? "true" : undefined}
    >
      <motion.div className={s.parallax} style={{ x, y }}>
        <motion.div
          className={s.handle}
          drag={!spec.fixed}
          dragConstraints={stageRef}
          dragElastic={0.12}
          dragMomentum={false}
          initial={reduce ? false : { opacity: 0, scale: 1.3, rotate: spin, y: -28 }}
          animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 19, delay: reduce ? 0 : delay }}
          whileHover={spec.fixed ? undefined : { scale: 1.04 }}
          whileDrag={{ scale: 1.08 }}
          onPointerDown={() => {
            if (!spec.fixed && ref.current) ref.current.style.zIndex = String(raise());
          }}
          onTap={onTap}
        >
          <div className={s.tilt}>
            <div className={s.sway}>{children}</div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

const FLOATERS = Array.from({ length: 9 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  delay: `${-((i * 1.9) % 12)}s`,
  dur: `${13 + (i % 5) * 2}s`,
  size: `${10 + (i % 3) * 4}px`,
}));

/**
 * The landing page. It opens on a sealed envelope; breaking the seal lets
 * the letter out, the scrapbook page fills in around it, and the pieces on
 * the page answer the letter line by line as it is written.
 */
export default function Scrapbook() {
  const [run, setRun] = useState(0);
  return <ScrapbookPage key={run} skipIntro={run > 0} onReplay={() => setRun((r) => r + 1)} />;
}

function ScrapbookPage({ skipIntro, onReplay }: { skipIntro: boolean; onReplay: () => void }) {
  const stageRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scale, mode } = useLetterFit(stageRef);
  const [opened, setOpened] = useState(skipIntro);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(new Set());
  const [decks, setDecks] = useState<Readonly<Record<string, number>>>({});
  const [moments, setMoments] = useState<ReadonlySet<Moment>>(new Set());
  const [pulse, setPulse] = useState(0);
  const [shake, setShake] = useState(false);
  const [moved, setMoved] = useState(false);
  const top = useRef(20);
  const raise = useCallback(() => {
    top.current += 1;
    setMoved(true);
    return top.current;
  }, []);

  const toggleFlip = (id: string) =>
    setFlipped((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Fire each moment once, when the letter has been written past its line.
  const fired = useRef(new Set<Moment>());
  const onBodyProgress = useCallback((shown: number) => {
    const fresh = CUE_ENDS.filter((c) => shown >= c.at && !fired.current.has(c.key));
    if (!fresh.length) return;
    for (const c of fresh) fired.current.add(c.key);
    setMoments(new Set(fired.current));
    for (const c of fresh) {
      if (c.key === "pastlives" || c.key === "lifetime") setPulse((p) => p + 1);
      if (c.key === "truelove") {
        setShake(true);
        window.setTimeout(() => setShake(false), 900);
      }
    }
  }, []);

  // Pointer (or phone tilt) drifts the whole collage a little.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 50, damping: 18 });
  const py = useSpring(my, { stiffness: 50, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set((e.clientX / window.innerWidth - 0.5) * 2);
      my.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      mx.set(Math.max(-1, Math.min(1, e.gamma / 25)));
      my.set(Math.max(-1, Math.min(1, (e.beta - 45) / 25)));
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("deviceorientation", onTilt);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, [mx, my, reduce]);

  const ctx: Ctx = { envelopeOpen, flipped, decks, moments };
  const done = moments.has("end");

  return (
    <div className={s.board} data-reduce={reduce ? "true" : undefined}>
      <div className={s.grid} aria-hidden="true" />
      <CursorTrail />

      <div className={s.floaters} aria-hidden="true">
        {FLOATERS.map((f, i) => (
          <span
            key={i}
            style={{ left: f.left, "--delay": f.delay, "--dur": f.dur, fontSize: f.size } as CSSProperties}
          >
            ♥
          </span>
        ))}
      </div>

      <main ref={stageRef} className={`${s.stage} ${shake ? m.shake : ""}`}>
        {!opened && <IntroEnvelope onOpen={() => setOpened(true)} />}

        {opened && (
          <>
            <RedString pulse={pulse} />

            {PIECES.map((spec, i) => (
              <Piece
                key={spec.id}
                spec={spec}
                index={i}
                stageRef={stageRef}
                px={px}
                py={py}
                reduce={reduce}
                raise={raise}
                onTap={
                  spec.tap === "envelope"
                    ? () => setEnvelopeOpen((o) => !o)
                    : spec.tap === "flip"
                      ? () => toggleFlip(spec.id)
                      : spec.tap === "next"
                        ? () => setDecks((d) => ({ ...d, [spec.id]: (d[spec.id] ?? 0) + 1 }))
                        : undefined
                }
              >
                {spec.render(ctx)}
              </Piece>
            ))}

            <div className={s.letterLayer}>
              <motion.div
                className={s.letter}
                initial={reduce ? false : { opacity: 0, y: 60, scale: 0.9, rotate: -4 }}
                animate={{ opacity: scale ? 1 : 0, y: 0, scale: 1, rotate: -1 }}
                transition={{ type: "spring", stiffness: 110, damping: 15 }}
              >
                <div className={s.letterBacking} aria-hidden="true" />
                <div className={s.letterBacking2} aria-hidden="true" />
                <Tape tone="red" angle={-5} style={{ left: "6%", top: "-1.4%", transform: "rotate(var(--tape-r))" }} />
                <Tape tone="pink" angle={6} style={{ left: "auto", right: "4%", top: "-1%", transform: "rotate(var(--tape-r))" }} />
                {scale > 0 && (
                  <PostCard
                    scale={scale}
                    fit={mode}
                    bodyText={LETTER}
                    greeting={{ top: "forever", bottom: "Yours, Always" }}
                    highlights={HIGHLIGHTS}
                    onBodyProgress={onBodyProgress}
                  />
                )}
                <div className={s.letterKiss} aria-hidden="true">
                  <Kiss id="letter" />
                </div>
                <LetterSeal active={done} />
              </motion.div>
            </div>

            <DreamSparkles active={moments.has("dream")} />
            <ShootingStar active={moments.has("stars")} />
            <TrueLoveStamp active={moments.has("truelove")} />
            <HeartBurst active={done} count={30} spread={0.42} className={m.letterBurst} />

            {done ? (
              <button type="button" className={m.replay} onClick={onReplay}>
                read it again ↻
              </button>
            ) : (
              <p className={s.hint} data-hidden={moved ? "true" : undefined}>
                psst… tap the photos, move things around ♡
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
}
