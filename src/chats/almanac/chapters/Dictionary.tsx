import type { Almanac } from "../data";
import { formatCount } from "../data";
import Chapter from "./Chapter";
import page from "../almanac.module.css";
import styles from "./Dictionary.module.css";

interface Entry {
  word: string;
  sound: string;
  kind: string;
  meaning: string;
  who: "her" | "him";
}

/** Words that are ours, in the spelling we actually type them. */
const ENTRIES: Entry[] = [
  { word: "merko", sound: "mer·ko", kind: "pronoun", meaning: "To me. As in, whatever you're having, merko bhi.", who: "her" },
  { word: "bhot", sound: "bhot", kind: "adverb", meaning: "Very, a lot; no vowels wasted.", who: "her" },
  { word: "terko", sound: "ter·ko", kind: "pronoun", meaning: "To you, usually followed by something I should have done.", who: "her" },
  { word: "acchaa", sound: "ach·chaa", kind: "interjection", meaning: "Okay. Or really? Or I see. It depends on how many a's.", who: "him" },
  { word: "bebuu", sound: "be·buu", kind: "noun", meaning: "You.", who: "him" },
  { word: "ofcss", sound: "of·coss", kind: "adverb", meaning: "Of course, with extra s for emphasis.", who: "him" },
];

export default function Dictionary({ almanac }: { almanac: Almanac }) {
  const entries = ENTRIES.map((e) => ({ ...e, count: almanac.words[e.who][e.word] ?? 0 })).filter(
    (e) => e.count > 0,
  );

  const figure = (
    <dl className={styles.lexicon}>
      {entries.map((e) => (
        <div key={e.word} className={styles.entry}>
          <dt className={styles.head}>
            <span className={e.who === "her" ? `${styles.word} ${page.her}` : `${styles.word} ${page.him}`}>
              {e.word}
            </span>{" "}
            <span className={styles.sound}>/{e.sound}/</span> <span className={styles.kind}>{e.kind}</span>
          </dt>
          <dd className={styles.meaning}>
            {e.meaning}
            <span className={styles.count}>
              {e.who === "her" ? "You" : "I"} typed it {formatCount(e.count)} times.
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );

  return (
    <Chapter id="words" numeral="IV" title="Our dictionary" figure={figure} flip>
      <p>
        Somewhere in {formatCount(almanac.totalMessages)} messages we stopped writing Hindi or English and
        started writing us. No dictionary has these words, so here is ours.
      </p>
      <p>
        The <span className={page.her}>rose</span> ones are yours and the <span className={page.him}>blue</span>{" "}
        ones are mine. You'd know which without the colours.
      </p>
    </Chapter>
  );
}
