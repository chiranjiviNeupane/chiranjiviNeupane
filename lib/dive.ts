/** Scene units. The water surface is y = 0 and everything below it is negative. */
export const SEABED = -74;
/** Height of the viewport in scene units, measured at the tower. Phones see more, so the tower is slimmer. */
export const VIEW_HEIGHT = 17;
export const VIEW_HEIGHT_COMPACT = 27;
/** Where the camera rests, looking down at the city. */
const FINAL_Y = SEABED + 25;
/** Share of the scroll, at the end, in which the camera tilts to reveal the city. */
const REVEAL = 0.14;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export interface Dive {
  /** Camera height. 0 is exactly at the waterline, which gives the half-under view. */
  y: number;
  /** 0..1 through the whole page. */
  progress: number;
  /** 0 until the end of the page, then 1 once the seabed city is in full view. */
  reveal: number;
}

/**
 * Maps scroll to depth. For the first screen the scene moves exactly with the
 * page, so the waterline and the hero text scroll together. After that the
 * remaining depth is spread over whatever length the page has.
 */
export function diveAt(scroll: number, viewport: number, pageHeight: number, view = VIEW_HEIGHT): Dive {
  const max = Math.max(pageHeight - viewport, 1);
  const progress = clamp01(scroll / max);
  const first = Math.min(viewport, max);
  if (scroll <= first) return { y: -(Math.max(scroll, 0) / viewport) * view, progress, reveal: 0 };
  const rest = clamp01((scroll - first) / Math.max(max - first, 1));
  const start = -(first / viewport) * view;
  return { y: start + (FINAL_Y - start) * rest, progress, reveal: smooth(clamp01((rest - 1 + REVEAL) / REVEAL)) };
}
