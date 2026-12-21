import { StampFrame } from './StampFrame';
import { LEAF_GREEN, PAPER, PINK, STAMP_RED, smallHeartPath } from './stampArt';

export function StampKey() {
  return (
    <StampFrame>
      {/* Left sprig */}
      <path d="M 22 70 Q 16 57 18 44" stroke={LEAF_GREEN} strokeWidth="1.5" fill="none" />
      <ellipse cx="14" cy="50" rx="6" ry="3.5" fill={LEAF_GREEN} transform="rotate(-35 14 50)" />
      <ellipse cx="12" cy="60" rx="5.5" ry="3" fill={LEAF_GREEN} transform="rotate(-20 12 60)" />
      <ellipse cx="15" cy="67" rx="5" ry="3" fill={LEAF_GREEN} transform="rotate(-10 15 67)" />

      {/* Right sprig */}
      <path d="M 68 70 Q 74 57 72 44" stroke={LEAF_GREEN} strokeWidth="1.5" fill="none" />
      <ellipse cx="76" cy="50" rx="6" ry="3.5" fill={LEAF_GREEN} transform="rotate(35 76 50)" />
      <ellipse cx="78" cy="60" rx="5.5" ry="3" fill={LEAF_GREEN} transform="rotate(20 78 60)" />
      <ellipse cx="75" cy="67" rx="5" ry="3" fill={LEAF_GREEN} transform="rotate(10 75 67)" />

      {/* Skeleton key, vertical and centered: bow, inner hole, stem, teeth */}
      <circle cx="45" cy="30" r="13" fill="none" stroke={STAMP_RED} strokeWidth="3" />
      <circle cx="45" cy="30" r="5.5" fill={PAPER} stroke={STAMP_RED} strokeWidth="2" />
      <rect x="43" y="42" width="4" height="28" fill={STAMP_RED} rx="1" />
      <rect x="47" y="53" width="7" height="3.5" fill={STAMP_RED} rx="1" />
      <rect x="47" y="61" width="6" height="3.5" fill={STAMP_RED} rx="1" />
      <rect x="47" y="68" width="5" height="3" fill={STAMP_RED} rx="1" />

      {/* Heart-shaped padlock over the key bow, with its shackle */}
      <path
        d="M 45 48 C 45 48 33 41 33 32 C 33 26 38 23 41 27 C 42.5 28.5 44 31 45 32 C 46 31 47.5 28.5 49 27 C 52 23 57 26 57 32 C 57 41 45 48 45 48 Z"
        fill="#e57373"
        opacity="0.92"
      />
      <path d="M 40 29 C 40 23 50 23 50 29" fill="none" stroke={STAMP_RED} strokeWidth="2.5" strokeLinecap="round" />

      {/* Tiny hearts in the top corners */}
      <path d={smallHeartPath(17, 17)} fill={PINK} />
      <path d={smallHeartPath(73, 17)} fill={PINK} />
    </StampFrame>
  );
}
