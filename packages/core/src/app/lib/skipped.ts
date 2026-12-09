// The nearest page after `from` in `step`'s direction that isn't marked
// skipped, or -1 when there is none.
export function nextShownPage(
  skipped: (boolean | undefined)[] | undefined,
  from: number,
  step: 1 | -1,
  count: number,
): number {
  for (let i = from + step; i >= 0 && i < count; i += step) {
    if (skipped?.[i] !== true) return i;
  }
  return -1;
}
