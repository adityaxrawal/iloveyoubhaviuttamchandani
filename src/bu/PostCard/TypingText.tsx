import { useEffect, useRef, useState } from 'react';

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
 * Types text out one character at a time. The not-yet-typed part is
 * rendered invisibly, so the final layout is reserved from the start and
 * nothing shifts while it types.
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

  // Parents pass a new onComplete on every render; reading it through a ref
  // keeps that from restarting the typing.
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!text || isDone || !shouldStart) return;

    let interval: ReturnType<typeof setInterval> | undefined;
    const timeout = setTimeout(() => {
      let currentLength = 0;
      interval = setInterval(() => {
        currentLength++;
        setDisplayedLength(currentLength);
        if (currentLength >= text.length) {
          clearInterval(interval);
          setIsDone(true);
          onCompleteRef.current?.();
        }
      }, speed);
    }, delay);

    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, [text, speed, delay, shouldStart, isDone]);

  const shownLength = shouldStart ? displayedLength : 0;

  const onProgressRef = useRef(onProgress);
  useEffect(() => {
    onProgressRef.current = onProgress;
  }, [onProgress]);
  useEffect(() => {
    onProgressRef.current?.(shownLength);
  }, [shownLength]);

  return (
    <span className={className}>
      {markTyped(text.slice(0, shownLength), text, highlights, highlightClassName)}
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

/** Splits the typed part so each highlighted phrase sits in its own <mark>. */
function markTyped(typed: string, full: string, phrases?: string[], markClass?: string) {
  if (!phrases?.length) return typed;
  const ranges = phrases
    .map((p) => {
      const start = full.indexOf(p);
      return start < 0 ? null : ([start, start + p.length] as const);
    })
    .filter((r): r is readonly [number, number] => r !== null)
    .sort((a, b) => a[0] - b[0]);
  const out: (string | ReturnType<typeof createMark>)[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start >= typed.length) break;
    if (start > at) out.push(typed.slice(at, start));
    out.push(createMark(typed.slice(start, Math.min(end, typed.length)), start, markClass));
    at = Math.min(end, typed.length);
  }
  if (at < typed.length) out.push(typed.slice(at));
  return out;
}

function createMark(text: string, key: number, markClass?: string) {
  return (
    <mark key={key} className={markClass}>
      {text}
    </mark>
  );
}
