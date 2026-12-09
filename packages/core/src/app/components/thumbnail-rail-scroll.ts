export type ThumbnailOffscreenDirection = 'above' | 'below' | null;

export function getThumbnailOffscreenDirection({
  itemTop,
  itemBottom,
  visibleTop,
  visibleBottom,
}: {
  itemTop: number;
  itemBottom: number;
  visibleTop: number;
  visibleBottom: number;
}): ThumbnailOffscreenDirection {
  if (itemBottom <= visibleTop) return 'above';
  if (itemTop >= visibleBottom) return 'below';
  return null;
}

export function getCenteredThumbnailScrollTop({
  itemTop,
  itemHeight,
  viewportHeight,
  topInset,
}: {
  itemTop: number;
  itemHeight: number;
  viewportHeight: number;
  topInset: number;
}): number {
  const visibleHeight = Math.max(0, viewportHeight - topInset);
  const centerOffset = Math.max(0, (visibleHeight - itemHeight) / 2);
  return Math.max(0, itemTop - topInset - centerOffset);
}

// Rows of varying height: rowTops[i] is where row i starts and the last entry
// is the list height.
export function getVisibleRowRange(
  scrollTop: number,
  viewportHeight: number,
  rowTops: number[],
  overscan: number,
): { start: number; end: number } {
  const count = rowTops.length - 1;
  if (count <= 0) return { start: 0, end: 0 };
  const start = Math.max(0, rowAt(rowTops, scrollTop) - overscan);
  const end = Math.min(count, rowAt(rowTops, scrollTop + viewportHeight) + overscan + 1);
  return { start, end };
}

// The last row starting at or above `y`.
function rowAt(rowTops: number[], y: number): number {
  let lo = 0;
  let hi = rowTops.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (rowTops[mid] <= y) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
