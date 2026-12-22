import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { StampHeart } from './StampHeart';
import { StampKey } from './StampKey';
import { Postmark } from './Postmark';
import TypingText from './TypingText';
import styles from './PostCard.module.css';

const DEFAULT_BODY = `The day you entered my life, it felt like a dream. A woman so charming, so kind, so beautiful, with a personality so unique that even the stars couldn't compare.
You made me realize that yes, true love does exist. And with you, baby, it feels like we've been together since past of the past lives, like my soul already knew yours before we ever met.
You are the most important person in my world. The one I want to tell everything to. The one whose laugh feels like home. The one I'd choose again, in every lifetime, without a second thought.
You didn't just walk into my life, you completed it. And every single day with you feels like a gift I never want to stop unwrapping.
Happy Birthday, my love. Here's to you; the most beautiful soul I've ever known.`;

interface PostCardProps {
  id?: string;
  toName?: string;
  fromName?: string;
  salutation?: string;
  bodyText?: string;
  date?: string;
  /**
   * Set to draw the card at a fixed scale inside another layout (the
   * scrapbook landing page) instead of filling the whole screen.
   */
  scale?: number;
  /**
   * With `scale`: 'tall' draws a longer card that holds the whole letter;
   * 'scroll' keeps the usual card and scrolls the body along as it types.
   */
  fit?: 'tall' | 'scroll';
  /** The two lines of the sign-off in the footer. */
  greeting?: { top: string; bottom: string };
  /** Called with the number of body characters typed so far. */
  onBodyProgress?: (shown: number) => void;
  /** Phrases in the body to mark with a highlighter as they are typed. */
  highlights?: string[];
}

/** Typing order: each line starts once the previous one has finished. */
const Phase = { To: 0, From: 1, Salutation: 2, Body: 3, Done: 4 } as const;
type Phase = (typeof Phase)[keyof typeof Phase];

export default function PostCard({
  toName = 'Bhavi',
  fromName = 'Aditya',
  salutation = 'My Love, Bhavi',
  bodyText = DEFAULT_BODY,
  date = '12/05',
  id,
  scale,
  fit = 'tall',
  greeting = { top: 'happy', bottom: 'Birthday Love' },
  onBodyProgress,
  highlights,
}: PostCardProps) {
  const [phase, setPhase] = useState<number>(Phase.To);
  const advanceTo = (next: Phase) => () => setPhase((p) => Math.max(p, next));
  const bodyRef = useRef<HTMLDivElement>(null);
  const scrolls = scale !== undefined && fit === 'scroll';

  // In a scrolling body, keep the line being typed in view, unless the reader
  // has scrolled back up to reread something.
  useEffect(() => {
    const body = bodyRef.current;
    if (!scrolls || !body || phase !== Phase.Body) return;
    let raf = 0;
    let lastSet = -1;
    let userMoved = false;
    const onScroll = () => {
      if (Math.abs(body.scrollTop - lastSet) > 4) userMoved = true;
    };
    body.addEventListener('scroll', onScroll, { passive: true });
    const follow = () => {
      raf = requestAnimationFrame(follow);
      if (userMoved) return;
      const cursor = body.querySelector<HTMLElement>('[data-typing-rest]');
      if (!cursor) return;
      const target = Math.max(0, cursor.offsetTop - body.offsetTop - body.clientHeight * 0.8);
      if (target > body.scrollTop + 1) {
        body.scrollTop = target;
        lastSet = body.scrollTop;
      }
    };
    raf = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(raf);
      body.removeEventListener('scroll', onScroll);
    };
  }, [scrolls, phase]);

  return (
    <div
      id={id}
      className={
        scale === undefined
          ? styles.page
          : `${styles.embedded} ${fit === 'tall' ? styles.tall : styles.scroll}`
      }
    >
      {/* wiggly-box mask applied here — this is the scalloped card */}
      <div
        className={styles.card}
        style={scale === undefined ? undefined : ({ '--scale': scale } as CSSProperties)}
      >
        {/* Content lives inside a padded inner div so padding is
            independent of the mask geometry */}
        <div className={styles.cardContent}>
          {/* SECTION 1 — Title */}
          <h1 className={styles.title}>A Love Letter</h1>

          {/* SECTION 2 — Recipients + Stamps */}
          <div className={styles.recipientRow}>
            <div className={styles.recipientBlock}>
              <div className={styles.recipientLine}>
                <span className={styles.label}>To:</span>
                <span className={styles.name}>
                  <TypingText
                    text={toName}
                    shouldStart={phase >= Phase.To}
                    speed={50}
                    onComplete={advanceTo(Phase.From)}
                  />
                </span>
                <span className={styles.underline} aria-hidden="true" />
              </div>
              <div className={styles.recipientLine}>
                <span className={styles.label}>From:</span>
                <span className={styles.name}>
                  <TypingText
                    text={fromName}
                    shouldStart={phase >= Phase.From}
                    speed={50}
                    onComplete={advanceTo(Phase.Salutation)}
                  />
                </span>
                <span className={styles.underline} aria-hidden="true" />
              </div>
            </div>

            <div className={styles.stamps} aria-label="Postal stamps">
              <StampHeart />
              <StampKey />
            </div>
          </div>

          {/* SECTION 3 — Salutation */}
          <p className={styles.salutation}>
            <TypingText
              text={salutation}
              shouldStart={phase >= Phase.Salutation}
              speed={40}
              onComplete={advanceTo(Phase.Body)}
            />
          </p>

          {/* SECTION 4 — Body */}
          <div ref={bodyRef} className={styles.body}>
            <TypingText
              text={bodyText}
              shouldStart={phase >= Phase.Body}
              speed={25}
              onComplete={advanceTo(Phase.Done)}
              onProgress={onBodyProgress}
              highlights={highlights}
              highlightClassName={styles.highlight}
            />
          </div>

          {/* Decorative divider */}
          <div className={styles.divider} aria-hidden="true">
            <span className={styles.dividerHeart}>♥</span>
          </div>

          {/* SECTION 5 — Footer */}
          <footer className={styles.footer}>
            <span className={styles.date}>{date}</span>
            <div className={styles.greeting} aria-label={`${greeting.top} ${greeting.bottom}`}>
              <span className={styles.happyText}>{greeting.top}</span>
              <span className={styles.valentinesText}>{greeting.bottom}</span>
            </div>
            <Postmark />
          </footer>
        </div>
      </div>
    </div>
  );
}

