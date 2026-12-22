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
import {
  Bunting,
  CandyHearts,
  CrayonCouple,
  DiscoBall,
  HeartNote,
  HugEnvelope,
  Kiss,
  LoveBalloons,
  LoveCard,
  Matchbox,
  NewsClipping,
  PhotoStrip,
  Polaroid,
  ReadMe,
  SpeechBubble,
  SquiggleHeart,
  StarScatter,
  StickerLabel,
  Tape,
  TornNote,
  Tulips,
} from "./pieces";
import s from "./scrapbook.module.css";

/**
 * Where a piece sits. x and y are the centre of the piece in percent of the
 * page; w is its width in page units (about 1% of the width on a laptop, 1%
 * of the width on a phone); r is its tilt in degrees.
 */
interface Spot {
  x: number;
  y: number;
  w: number;
  r: number;
}

interface PieceSpec {
  id: string;
  desk: Spot;
  /** Leave out to hide the piece on a phone. */
  phone?: Spot;
  /** How far it drifts with the pointer; bigger feels closer. */
  depth?: number;
  /** Stacking order to start with. */
  z?: number;
  render: (ctx: { envelopeOpen: boolean }) => ReactNode;
  tap?: "envelope";
}

const PIECES: PieceSpec[] = [
  /* ---------------- left of the letter ---------------- */
  {
    id: "disco",
    desk: { x: 6.5, y: 11, w: 7, r: 0 },
    depth: 0.6,
    render: () => <DiscoBall />,
  },
  {
    id: "favorite",
    desk: { x: 18, y: 8, w: 14, r: -7 },
    phone: { x: 50, y: 4, w: 34, r: -4 },
    depth: 1.1,
    z: 6,
    render: () => <StickerLabel>my favorite person ↘</StickerLabel>,
  },
  {
    id: "polaroid-1",
    desk: { x: 21, y: 30, w: 14, r: -7 },
    phone: { x: 13, y: 7, w: 26, r: -10 },
    depth: 1.4,
    render: () => (
      <Polaroid src="/anniversary/photo-1.jpg" alt="Us, close together" caption="you & me ♡" tapeAngle={-8} />
    ),
  },
  {
    id: "stars-left",
    desk: { x: 4, y: 31, w: 7, r: -8 },
    depth: 0.5,
    render: () => <StarScatter id="left" />,
  },
  {
    id: "strip",
    desk: { x: 8, y: 55, w: 8.5, r: 5 },
    depth: 1.2,
    render: () => (
      <PhotoStrip
        srcs={["/anniversary/film-1.jpg", "/anniversary/film-2.jpg", "/anniversary/film-3.jpg"]}
      />
    ),
  },
  {
    id: "matchbox",
    desk: { x: 29.5, y: 49, w: 7, r: 12 },
    depth: 1.3,
    render: () => <Matchbox />,
  },
  {
    id: "heart-note",
    desk: { x: 20.5, y: 68, w: 17, r: -5 },
    phone: { x: 17, y: 94, w: 32, r: 6 },
    depth: 1.1,
    render: () => <HeartNote />,
  },
  {
    id: "balloons",
    desk: { x: 8.5, y: 88, w: 13, r: -6 },
    depth: 0.8,
    render: () => <LoveBalloons />,
  },
  {
    id: "kiss-left",
    desk: { x: 29, y: 88, w: 6, r: -16 },
    phone: { x: 92, y: 30, w: 12, r: 24 },
    depth: 0.9,
    render: () => <Kiss />,
  },
  {
    id: "squiggle-left",
    desk: { x: 30, y: 14, w: 5, r: 8 },
    depth: 0.7,
    render: () => <SquiggleHeart id="left" />,
  },

  /* ---------------- right of the letter ---------------- */
  {
    id: "read-me",
    desk: { x: 72, y: 36, w: 10, r: -4 },
    depth: 0.8,
    render: () => <ReadMe />,
  },
  {
    id: "love-card",
    desk: { x: 77, y: 18, w: 10.5, r: 10 },
    phone: { x: 87, y: 7, w: 21, r: 12 },
    depth: 1.4,
    render: () => <LoveCard />,
  },
  {
    id: "clipping",
    desk: { x: 90.5, y: 17, w: 12.5, r: -4 },
    depth: 1,
    render: () => <NewsClipping />,
  },
  {
    id: "polaroid-2",
    desk: { x: 90.5, y: 46, w: 12.5, r: 6 },
    depth: 1.3,
    render: () => (
      <Polaroid src="/anniversary/photo-2.jpg" alt="Us, smiling by the lake" caption="my favourite view" tape="mint" tapeAngle={5} />
    ),
  },
  {
    id: "bubble",
    desk: { x: 74, y: 52, w: 11, r: -6 },
    depth: 1.1,
    render: () => <SpeechBubble>we should kiss.</SpeechBubble>,
  },
  {
    id: "crayon",
    desk: { x: 79, y: 74, w: 12.5, r: 4 },
    depth: 0.9,
    render: () => <CrayonCouple />,
  },
  {
    id: "envelope",
    desk: { x: 90, y: 72, w: 13, r: -7 },
    phone: { x: 82, y: 94, w: 30, r: -8 },
    depth: 1.5,
    z: 7,
    tap: "envelope",
    render: ({ envelopeOpen }) => <HugEnvelope open={envelopeOpen} />,
  },
  {
    id: "candies",
    desk: { x: 72.5, y: 88, w: 9.5, r: 0 },
    phone: { x: 50, y: 97.5, w: 22, r: 0 },
    depth: 1,
    render: () => <CandyHearts />,
  },
  {
    id: "tulips",
    desk: { x: 94.5, y: 88, w: 7, r: -10 },
    depth: 0.8,
    render: () => <Tulips />,
  },
  {
    id: "kiss-right",
    desk: { x: 97, y: 33, w: 4.5, r: 22 },
    depth: 0.9,
    render: () => <Kiss tone="#d23a55" />,
  },
  {
    id: "note-right",
    desk: { x: 84, y: 91, w: 9, r: 6 },
    depth: 0.9,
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
    id: "stars-right",
    desk: { x: 69, y: 70, w: 6, r: 12 },
    depth: 0.5,
    render: () => <StarScatter id="right" />,
  },
];

/* Card sizes the letter is designed at (see PostCard.module.css): the
   tall card holds the whole letter; the usual ones scroll as they type. */
const LETTER_TALL = { w: 528, h: 1056 };
const LETTER_WIDE = { w: 484, h: 792 };
const LETTER_NARROW = { w: 320, h: 640 };
/** Below this, the tall card's writing gets too small to read. */
const MIN_TALL_SCALE = 0.74;

function useLetterFit(boardRef: RefObject<HTMLElement | null>) {
  const [fit, setFit] = useState<{ scale: number; mode: "tall" | "scroll" }>({
    scale: 0,
    mode: "tall",
  });
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const measure = () => {
      const { width, height } = board.getBoundingClientRect();
      const narrow = matchMedia("(max-width: 550px)").matches;
      const portrait = height > width * 1.05;
      const availW = width * (portrait ? 0.9 : 0.4);
      const availH = height * (portrait ? 0.8 : 0.93);
      const fitTo = (c: { w: number; h: number }) => Math.min(1.1, availW / c.w, availH / c.h);
      const tall = fitTo(LETTER_TALL);
      if (!narrow && tall >= MIN_TALL_SCALE) setFit({ scale: tall, mode: "tall" });
      else setFit({ scale: fitTo(narrow ? LETTER_NARROW : LETTER_WIDE), mode: "scroll" });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(board);
    return () => ro.disconnect();
  }, [boardRef]);
  return fit;
}

function Piece({
  spec,
  index,
  boardRef,
  px,
  py,
  reduce,
  raise,
  onTap,
  children,
}: {
  spec: PieceSpec;
  index: number;
  boardRef: RefObject<HTMLElement | null>;
  px: MotionValue<number>;
  py: MotionValue<number>;
  reduce: boolean;
  raise: () => number;
  onTap?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const depth = spec.depth ?? 1;
  const x = useTransform(px, (v) => v * depth * 16);
  const y = useTransform(py, (v) => v * depth * 11);
  const { desk, phone } = spec;

  const vars = {
    "--x": `${desk.x}%`,
    "--y": `${desk.y}%`,
    "--w": desk.w,
    "--z": spec.z ?? 3,
    "--px": `${phone?.x ?? desk.x}%`,
    "--py": `${phone?.y ?? desk.y}%`,
    "--pw": phone?.w ?? desk.w,
    "--sway-delay": `${(index * 0.37) % 2.5}s`,
    "--sway-dur": `${5 + (index % 4)}s`,
  } as CSSProperties;

  // Pieces land one after another, a beat apart, while the letter types.
  const delay = 0.35 + index * 0.11;
  const drop = ((index * 47) % 30) - 15;

  return (
    <div
      ref={ref}
      className={s.piece}
      style={vars}
      data-phone={phone ? "show" : "hide"}
      data-tappable={onTap ? "true" : undefined}
    >
      <motion.div className={s.parallax} style={{ x, y }}>
        <motion.div
          className={s.handle}
          drag
          dragConstraints={boardRef}
          dragElastic={0.18}
          dragTransition={{ power: 0.25, timeConstant: 220 }}
          initial={
            reduce ? false : { opacity: 0, scale: 1.45, rotate: desk.r + drop, y: -36 }
          }
          animate={{ opacity: 1, scale: 1, rotate: desk.r, y: 0 }}
          transition={{ type: "spring", stiffness: 240, damping: 17, delay: reduce ? 0 : delay }}
          whileHover={{ scale: 1.05 }}
          whileDrag={{ scale: 1.1, rotate: desk.r * 0.4 }}
          onPointerDown={() => {
            if (ref.current) ref.current.style.zIndex = String(raise());
          }}
          onTap={onTap}
        >
          <div className={s.sway}>{children}</div>
        </motion.div>
      </motion.div>
    </div>
  );
}

const FLOATERS = Array.from({ length: 10 }, (_, i) => ({
  left: `${(i * 37 + 7) % 100}%`,
  delay: `${(i * 1.9) % 12}s`,
  dur: `${11 + (i % 5) * 2}s`,
  size: `${10 + (i % 4) * 5}px`,
}));

/**
 * The landing page: a scrapbook page with the love letter taped in the
 * middle and cut-outs, stickers and doodles all around it. Everything but
 * the letter can be picked up and moved.
 */
export default function Scrapbook() {
  const boardRef = useRef<HTMLElement>(null);
  const reduce = useReducedMotion() ?? false;
  const { scale, mode } = useLetterFit(boardRef);
  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [moved, setMoved] = useState(false);
  const top = useRef(20);
  const raise = useCallback(() => {
    top.current += 1;
    setMoved(true);
    return top.current;
  }, []);

  // Pointer (or phone tilt) drifts the whole collage a little.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 60, damping: 18 });
  const py = useSpring(my, { stiffness: 60, damping: 18 });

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

  return (
    <main ref={boardRef} className={s.board} data-reduce={reduce ? "true" : undefined}>
      <div className={s.grid} aria-hidden="true" />
      <div className={s.backScribbles} aria-hidden="true" />
      <Bunting />

      <div className={s.floaters} aria-hidden="true">
        {FLOATERS.map((f, i) => (
          <span
            key={i}
            style={
              {
                left: f.left,
                "--delay": f.delay,
                "--dur": f.dur,
                fontSize: f.size,
              } as CSSProperties
            }
          >
            ♥
          </span>
        ))}
      </div>

      {PIECES.map((spec, i) => (
        <Piece
          key={spec.id}
          spec={spec}
          index={i}
          boardRef={boardRef}
          px={px}
          py={py}
          reduce={reduce}
          raise={raise}
          onTap={spec.tap === "envelope" ? () => setEnvelopeOpen((o) => !o) : undefined}
        >
          {spec.render({ envelopeOpen })}
        </Piece>
      ))}

      <div className={s.letterLayer}>
      <motion.div
        className={s.letter}
        initial={reduce ? false : { opacity: 0, y: 30, rotate: -2 }}
        animate={{ opacity: scale ? 1 : 0, y: 0, rotate: -1 }}
        transition={{ type: "spring", stiffness: 120, damping: 16 }}
      >
        <div className={s.letterBacking} aria-hidden="true" />
        <div className={s.letterBacking2} aria-hidden="true" />
        <Tape tone="red" style={{ "--tape-r": "-4deg", left: "8%", top: "-1.2%" } as CSSProperties} />
        <Tape tone="pink" style={{ "--tape-r": "6deg", right: "6%", top: "-0.6%", left: "auto" } as CSSProperties} />
        <Tape tone="kraft" style={{ "--tape-r": "-3deg", left: "40%", top: "auto", bottom: "-1.4%" } as CSSProperties} />
        {scale > 0 && <PostCard scale={scale} fit={mode} />}
      </motion.div>
      </div>

      <p className={s.hint} data-hidden={moved ? "true" : undefined}>
        psst… you can pick things up and move them around ♡
      </p>
    </main>
  );
}
