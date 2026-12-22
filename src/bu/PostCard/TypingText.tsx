import { useEffect, useRef, useState } from 'react';

interface TypingTextProps {
  text?: string;
  /** Milliseconds per character. */
  speed?: number;
  /** Milliseconds before the first character. */
  delay?: number;
  shouldStart?: boolean;
  onComplete?: () => void;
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

  return (
    <span className={className}>
      {text.slice(0, shownLength)}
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
