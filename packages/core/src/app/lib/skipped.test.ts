import { describe, expect, it } from 'vitest';
import { nextShownPage } from './skipped';

describe('nextShownPage', () => {
  const skipped = [undefined, true, true, false];

  it('steps over skipped pages in either direction', () => {
    expect(nextShownPage(skipped, 0, 1, 4)).toBe(3);
    expect(nextShownPage(skipped, 3, -1, 4)).toBe(0);
  });

  it('returns -1 past the ends', () => {
    expect(nextShownPage(skipped, 3, 1, 4)).toBe(-1);
    expect(nextShownPage([true, false], 1, -1, 2)).toBe(-1);
  });

  it('treats a missing array as nothing skipped', () => {
    expect(nextShownPage(undefined, 1, 1, 3)).toBe(2);
  });

  it('finds the first and last shown page from outside the deck', () => {
    expect(nextShownPage([true, false, true], -1, 1, 3)).toBe(1);
    expect(nextShownPage([true, false, true], 3, -1, 3)).toBe(1);
  });
});
