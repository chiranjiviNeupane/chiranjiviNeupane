import { describe, expect, it } from 'vitest';
import { diveAt, SEABED, VIEW_HEIGHT } from '@/lib/dive';

describe('scroll to depth', () => {
  it('starts exactly at the waterline', () => {
    expect(diveAt(0, 900, 9000).y).toBeCloseTo(0);
    expect(diveAt(-40, 900, 9000).y).toBeCloseTo(0); // iOS overscroll
  });

  it('moves with the page for the first screen, so the waterline stays under the text', () => {
    expect(diveAt(450, 900, 9000).y).toBeCloseTo(-VIEW_HEIGHT / 2);
    expect(diveAt(900, 900, 9000).y).toBeCloseTo(-VIEW_HEIGHT);
  });

  it.each([4000, 9000, 20000])('only ever goes down and ends above the seabed on a %spx page', (page) => {
    let previous = 1;
    for (let scroll = 0; scroll <= page - 900; scroll += 50) {
      const { y } = diveAt(scroll, 900, page);
      expect(y).toBeLessThan(previous);
      previous = y;
    }
    const end = diveAt(page - 900, 900, page);
    expect(end.reveal).toBe(1);
    expect(end.y).toBeGreaterThan(SEABED);
  });

  it('copes with a page that does not scroll', () => {
    expect(Number.isFinite(diveAt(0, 900, 900).y)).toBe(true);
  });
});
