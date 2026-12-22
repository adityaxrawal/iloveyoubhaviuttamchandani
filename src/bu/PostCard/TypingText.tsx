import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

interface TypingTextProps {
  text?: string;
  /** Milliseconds per character. */
  speed?: number;
  /** Milliseconds before the first character. */
  delay?: number;
  shouldStart?: boolean;
  onComplete?: () => void;
  /** Called with the number of characters shown so far, as it types. */
  onProgress?: (shown: number) => void;
  /** Phrases to mark with a highlighter as they are typed. */
  highlights?: string[];
  highlightClassName?: string;
  className?: string;
}

/**
 * Longest gap between two frames that still counts as typing time. When a
 * phone drops frames or the tab was in the background, the pen picks up
 * where it was instead of dumping a paragraph at once.
 */
const MAX_FRAME_GAP = 120;

/**
 * Types text out one character at a time. The not-yet-typed part is
 * rendered invisibly, so the final layout is reserved from the start and
 * nothing shifts while it types.
 *
 * Timing runs on animation frames against the clock, not on setInterval,
 * so the pace stays even when the page is busy: a slow frame types the
 * characters it owes rather than letting a queue of timers pile up.
 */
export default function TypingText({
  text = '',
  speed = 30,
  delay = 0,
  shouldStart = true,
  onComplete,
  onProgress,
  highlights,
  highlightClassName,
  className,
}: TypingTextProps) {
  const [displayedLength, setDisplayedLength] = useState(0);
  const [isDone, setIsDone] = useState(false);

  // Parents pass new callbacks on every render; reading them through refs
  // keeps that from restarting the typing.
  const onCompleteRef = useRef(onComplete);
  const onProgressRef = useRef(onProgress);
  useEffect(() => {
    onCompleteRef.current = onComplete;
    onProgressRef.current = onProgress;
  }, [onComplete, onProgress]);

  useEffect(() => {
    if (!text || isDone || !shouldStart) return;

    let raf = 0;
    let last = 0;
    let typed = 0;
    let budget = -delay;
    let shown = 0;

    const tick = (now: number) => {
      const gap = last ? Math.min(now - last, MAX_FRAME_GAP) : 0;
      last = now;
      budget += gap;
      typed = Math.min(text.length, Math.max(0, Math.floor(budget / speed)));
      if (typed !== shown) {
        shown = typed;
        setDisplayedLength(typed);
      }
      if (typed >= text.length) {
        setIsDone(true);
        onCompleteRef.current?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [text, speed, delay, shouldStart, isDone]);

  const shownLength = shouldStart ? displayedLength : 0;

  useEffect(() => {
    onProgressRef.current?.(shownLength);
  }, [shownLength]);

  const ranges = useMemo(() => findRanges(text, highlights), [text, highlights]);

  return (
    <span className={className}>
      {markTyped(text.slice(0, shownLength), ranges, highlightClassName)}
      <span
        style={{ visibility: 'hidden', userSelect: 'none' }}
        aria-hidden="true"
        data-typing-rest=""
      >
        {text.slice(shownLength)}
      </span>
    </span>
  );
}

type Range = readonly [start: number, end: number];

function findRanges(full: string, phrases?: string[]): Range[] {
  if (!phrases?.length) return [];
  return phrases
    .map((p) => {
      const start = full.indexOf(p);
      return start < 0 ? null : ([start, start + p.length] as const);
    })
    .filter((r): r is Range => r !== null)
    .sort((a, b) => a[0] - b[0]);
}

/** Splits the typed part so each highlighted phrase sits in its own <mark>. */
function markTyped(typed: string, ranges: Range[], markClass?: string) {
  if (!ranges.length) return typed;
  const out: ReactNode[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start >= typed.length) break;
    if (start < at) continue;
    if (start > at) out.push(typed.slice(at, start));
    const stop = Math.min(end, typed.length);
    out.push(
      <mark key={start} className={markClass}>
        {typed.slice(start, stop)}
      </mark>,
    );
    at = stop;
  }
  if (at < typed.length) out.push(typed.slice(at));
  return out;
}
