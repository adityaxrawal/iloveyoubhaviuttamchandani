interface PaperGrainFilterProps {
  id: string;
  /** Fixed seed, so the grain looks the same on every render. */
  seed: number;
  /** Strongest alpha the grain reaches, e.g. 0.04. */
  opacity: number;
  baseFrequency?: string;
}

/**
 * The faint paper grain the hand-drawn illustrations lay over their
 * background: grayscale fractal noise faded to a few percent alpha.
 */
export function PaperGrainFilter({
  id,
  seed,
  opacity,
  baseFrequency = "0.035 0.075",
}: PaperGrainFilterProps) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={baseFrequency}
        numOctaves="2"
        seed={seed}
        result="noise"
      />
      <feColorMatrix in="noise" type="saturate" values="0" result="grayNoise" />
      <feComponentTransfer in="grayNoise">
        <feFuncA type="table" tableValues={`0 ${opacity}`} />
      </feComponentTransfer>
    </filter>
  );
}
