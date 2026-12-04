const DRAG_THRESHOLD_RATIO = 1 / 3;
const FLING_VELOCITY_THRESHOLD = 800;

/**
 * Decides which page a completed pan gesture should snap to. `direction` is
 * always -1, 0 or +1 by construction, so the result can never be more than
 * one page away from `currentIndex` regardless of how large `translationX`
 * or `velocityX` are.
 *
 * Positive `translationX` (dragging right) reveals the previous page;
 * negative (dragging left) reveals the next one — matches how the track's
 * translateX is applied in index.tsx.
 */
export function snapIndex({
  currentIndex,
  translationX,
  velocityX,
  pageWidth,
  pageCount,
}: {
  currentIndex: number;
  translationX: number;
  velocityX: number;
  pageWidth: number;
  pageCount: number;
}): number {
  'worklet';
  let direction = 0;

  if (translationX <= -pageWidth * DRAG_THRESHOLD_RATIO || velocityX <= -FLING_VELOCITY_THRESHOLD) {
    direction = 1;
  } else if (translationX >= pageWidth * DRAG_THRESHOLD_RATIO || velocityX >= FLING_VELOCITY_THRESHOLD) {
    direction = -1;
  }

  const next = currentIndex + direction;
  return Math.min(Math.max(next, 0), pageCount - 1);
}

function rubberBandClamp(overscroll: number, dimension: number, coefficient: number): number {
  'worklet';
  return (overscroll * dimension * coefficient) / (dimension + coefficient * overscroll);
}

/**
 * Diminishing-resistance clamp for dragging past [min, max] — the
 * "rubber-band at the ends" feel. Within bounds, returns `value` unchanged.
 */
export function rubberBand(
  value: number,
  min: number,
  max: number,
  dimension: number,
  coefficient = 0.55,
): number {
  'worklet';
  if (value < min) {
    return min - rubberBandClamp(min - value, dimension, coefficient);
  }
  if (value > max) {
    return max + rubberBandClamp(value - max, dimension, coefficient);
  }
  return value;
}
