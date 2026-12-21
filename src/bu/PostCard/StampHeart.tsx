import { StampFrame } from './StampFrame';
import { LEAF_GREEN, PINK, STAMP_RED, smallHeartPath } from './stampArt';

export function StampHeart() {
  return (
    <StampFrame>
      {/* Left sprig: curved stem and leaves */}
      <path d="M 24 68 Q 17 55 19 42" stroke={LEAF_GREEN} strokeWidth="1.5" fill="none" />
      <ellipse cx="15" cy="48" rx="6" ry="3.5" fill={LEAF_GREEN} transform="rotate(-35 15 48)" />
      <ellipse cx="13" cy="58" rx="6" ry="3.5" fill={LEAF_GREEN} transform="rotate(-20 13 58)" />
      <ellipse cx="17" cy="65" rx="5" ry="3" fill={LEAF_GREEN} transform="rotate(-10 17 65)" />

      {/* Right sprig, mirrored */}
      <path d="M 66 68 Q 73 55 71 42" stroke={LEAF_GREEN} strokeWidth="1.5" fill="none" />
      <ellipse cx="75" cy="48" rx="6" ry="3.5" fill={LEAF_GREEN} transform="rotate(35 75 48)" />
      <ellipse cx="77" cy="58" rx="6" ry="3.5" fill={LEAF_GREEN} transform="rotate(20 77 58)" />
      <ellipse cx="73" cy="65" rx="5" ry="3" fill={LEAF_GREEN} transform="rotate(10 73 65)" />

      {/* Pink hearts behind, left and right */}
      <path
        d="M 27 50 C 27 43 20 43 20 50 C 20 56 27 62 27 62 C 27 62 34 56 34 50 C 34 43 27 43 27 50 Z"
        fill={PINK}
        opacity="0.85"
      />
      <path
        d="M 63 50 C 63 43 56 43 56 50 C 56 56 63 62 63 62 C 63 62 70 56 70 50 C 70 43 63 43 63 50 Z"
        fill={PINK}
        opacity="0.85"
      />

      {/* Main deep-red heart, front center */}
      <path
        d="M 45 68 C 45 68 22 52 22 38 C 22 27 32 23 38 30 C 40 32 43 36 45 38 C 47 36 50 32 52 30 C 58 23 68 27 68 38 C 68 52 45 68 45 68 Z"
        fill={STAMP_RED}
      />

      {/* Small floating hearts above */}
      <path d={smallHeartPath(30, 28)} fill={PINK} />
      <path d={smallHeartPath(60, 24)} fill={PINK} />
      <path d={smallHeartPath(45, 19)} fill="#e57373" />
      <path d={smallHeartPath(38, 22, 2.5, 3, 1.5)} fill={PINK} opacity="0.7" />
    </StampFrame>
  );
}
