import { rubberBand, snapIndex } from './snap';

const PAGE_WIDTH = 300;

function snap(overrides: Partial<Parameters<typeof snapIndex>[0]> = {}) {
  return snapIndex({
    currentIndex: 1,
    translationX: 0,
    velocityX: 0,
    pageWidth: PAGE_WIDTH,
    pageCount: 3,
    ...overrides,
  });
}

describe('snapIndex', () => {
  test('a drag below the threshold stays on the current page', () => {
    expect(snap({ translationX: -(PAGE_WIDTH / 3) + 1 })).toBe(1);
  });

  test('a drag at or past the threshold advances to the next page', () => {
    expect(snap({ translationX: -(PAGE_WIDTH / 3) })).toBe(2);
  });

  test('a drag past the threshold in the other direction goes back a page', () => {
    expect(snap({ translationX: PAGE_WIDTH / 3 })).toBe(0);
  });

  test('a fast fling advances a page even with little translation', () => {
    expect(snap({ translationX: -5, velocityX: -801 })).toBe(2);
  });

  test('velocity just under the fling threshold does not advance', () => {
    expect(snap({ translationX: 0, velocityX: -799 })).toBe(1);
  });

  test('clamps at the start of the track', () => {
    expect(snap({ currentIndex: 0, translationX: PAGE_WIDTH })).toBe(0);
  });

  test('clamps at the end of the track', () => {
    expect(snap({ currentIndex: 2, translationX: -PAGE_WIDTH })).toBe(2);
  });

  test('never skips more than one page, however large the drag', () => {
    expect(snap({ currentIndex: 0, translationX: -10000, velocityX: -10000 })).toBe(1);
  });
});

describe('rubberBand', () => {
  test('passes values inside the bounds through unchanged', () => {
    expect(rubberBand(50, 0, 100, 300)).toBe(50);
    expect(rubberBand(0, 0, 100, 300)).toBe(0);
    expect(rubberBand(100, 0, 100, 300)).toBe(100);
  });

  test('resists dragging below the minimum, by a diminishing amount', () => {
    const near = rubberBand(-10, 0, 100, 300);
    const far = rubberBand(-100, 0, 100, 300);

    expect(near).toBeGreaterThan(-10); // pulled back toward the bound
    expect(near).toBeLessThan(0);
    // Resistance grows with overscroll, so the *ratio* actually displayed
    // shrinks the further past the bound you drag.
    expect(Math.abs(far) / 100).toBeLessThan(Math.abs(near) / 10);
  });

  test('resists dragging above the maximum by the same amount as below the minimum', () => {
    const belowMinOverflow = 0 - rubberBand(-10, 0, 100, 300);
    const aboveMaxOverflow = rubberBand(110, 0, 100, 300) - 100;
    expect(aboveMaxOverflow).toBeCloseTo(belowMinOverflow, 5);
  });
});
