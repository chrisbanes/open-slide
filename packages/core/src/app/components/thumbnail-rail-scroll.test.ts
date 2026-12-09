import { describe, expect, it } from 'vitest';
import {
  getCenteredThumbnailScrollTop,
  getThumbnailOffscreenDirection,
  getVisibleRowRange,
} from './thumbnail-rail-scroll';

describe('getThumbnailOffscreenDirection', () => {
  const visibleBounds = { visibleTop: 40, visibleBottom: 540 };

  it('reports a thumbnail fully above the visible area', () => {
    expect(getThumbnailOffscreenDirection({ itemTop: -80, itemBottom: 40, ...visibleBounds })).toBe(
      'above',
    );
  });

  it('reports a thumbnail fully below the visible area', () => {
    expect(
      getThumbnailOffscreenDirection({ itemTop: 540, itemBottom: 660, ...visibleBounds }),
    ).toBe('below');
  });

  it('keeps the control hidden while a thumbnail is fully visible', () => {
    expect(
      getThumbnailOffscreenDirection({ itemTop: 120, itemBottom: 240, ...visibleBounds }),
    ).toBeNull();
  });

  it('keeps the control hidden while either edge remains visible', () => {
    expect(
      getThumbnailOffscreenDirection({ itemTop: 20, itemBottom: 80, ...visibleBounds }),
    ).toBeNull();
    expect(
      getThumbnailOffscreenDirection({ itemTop: 500, itemBottom: 580, ...visibleBounds }),
    ).toBeNull();
  });
});

describe('getCenteredThumbnailScrollTop', () => {
  it('centers the thumbnail inside the unobscured viewport', () => {
    expect(
      getCenteredThumbnailScrollTop({
        itemTop: 1040,
        itemHeight: 120,
        viewportHeight: 600,
        topInset: 40,
      }),
    ).toBe(780);
  });

  it('does not scroll before the start of the list', () => {
    expect(
      getCenteredThumbnailScrollTop({
        itemTop: 40,
        itemHeight: 120,
        viewportHeight: 600,
        topInset: 40,
      }),
    ).toBe(0);
  });
});

describe('getVisibleRowRange', () => {
  // Rows 1-3 are collapsed to 10px between 100px rows.
  const tops = [0, 100, 110, 120, 130, 230];

  it('finds the rows under the viewport with overscan', () => {
    expect(getVisibleRowRange(0, 50, tops, 0)).toEqual({ start: 0, end: 1 });
    expect(getVisibleRowRange(105, 20, tops, 0)).toEqual({ start: 1, end: 4 });
    expect(getVisibleRowRange(105, 20, tops, 1)).toEqual({ start: 0, end: 5 });
  });

  it('clamps past the end of the list', () => {
    expect(getVisibleRowRange(200, 500, tops, 2)).toEqual({ start: 2, end: 5 });
  });

  it('is empty for no rows', () => {
    expect(getVisibleRowRange(0, 100, [0], 2)).toEqual({ start: 0, end: 0 });
  });
});
