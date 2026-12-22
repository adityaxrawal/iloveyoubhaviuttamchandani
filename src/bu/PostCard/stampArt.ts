/** Colors and shapes shared by the postage stamps. */
export const PAPER = '#fdf3e7';
export const STAMP_RED = '#c0392b';
export const LEAF_GREEN = '#8faa7a';
export const PINK = '#f48fb1';

/** Small heart path with its top dip at (x, y), about 7 wide and 5 tall. */
export function smallHeartPath(x: number, y: number, w = 3.5, h = 5, dip = 2.5) {
  return `M ${x} ${y} C ${x} ${y - dip} ${x - w} ${y - dip} ${x - w} ${y} C ${x - w} ${y + dip} ${x} ${y + h} ${x} ${y + h} C ${x} ${y + h} ${x + w} ${y + dip} ${x + w} ${y} C ${x + w} ${y - dip} ${x} ${y - dip} ${x} ${y} Z`;
}
