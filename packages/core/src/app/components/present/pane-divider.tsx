import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { clampPane, PANE_MAX, PANE_MIN } from './pane-split';

type Measure = () => { size: number; total: number };

const KEY_STEPS: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  PageDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
  PageUp: -1,
};

// A splitter that stores the pane's share of `total` instead of pixels, so a
// layout tuned on one screen still fits another. Double-click or Home hands
// the pane back to the automatic layout.
export function PaneDivider({
  orientation,
  label,
  value,
  measure,
  observe,
  onChange,
  className,
}: {
  orientation: 'vertical' | 'horizontal';
  label: string;
  value: number | null;
  measure: Measure;
  // The elements whose resizing can change the measured fraction.
  observe: () => (Element | null | undefined)[];
  onChange: (fraction: number | null, live?: boolean) => void;
  className?: string;
}) {
  const [dragging, setDragging] = useState(false);
  const [rendered, setRendered] = useState<number | null>(null);
  const dragRef = useRef<{ start: number; size: number; total: number; last?: number } | null>(
    null,
  );
  const vertical = orientation === 'vertical';

  // CSS clamps the stored fraction, so report and step from the size on screen.
  const renderedFraction = () => {
    const { size, total } = measure();
    return total > 0 ? clampPane(size / total) : (value ?? 0.5);
  };
  const measureRef = useRef(measure);
  measureRef.current = measure;
  const observeRef = useRef(observe);
  observeRef.current = observe;
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      const { size, total } = measureRef.current();
      if (total > 0) setRendered(clampPane(size / total));
    });
    for (const el of observeRef.current()) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const pos = (e: React.PointerEvent) => (vertical ? e.clientX : e.clientY);

  useEffect(() => {
    if (!dragging) return;
    const prev = { cursor: document.body.style.cursor, select: document.body.style.userSelect };
    document.body.style.cursor = vertical ? 'col-resize' : 'row-resize';
    document.body.style.userSelect = 'none';
    return () => {
      document.body.style.cursor = prev.cursor;
      document.body.style.userSelect = prev.select;
    };
  }, [dragging, vertical]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { start: pos(e), ...measure() };
    setDragging(true);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.total <= 0) return;
    drag.last = (drag.size + pos(e) - drag.start) / drag.total;
    onChange(drag.last, true);
  };

  const endDrag = () => {
    const last = dragRef.current?.last;
    if (last !== undefined) onChange(last);
    dragRef.current = null;
    setDragging(false);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    endDrag();
  };

  // Every arrow and page key is consumed: the presenter turns any of them it
  // receives into a slide change.
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Home') {
      e.preventDefault();
      e.stopPropagation();
      onChange(null);
      return;
    }
    const direction = KEY_STEPS[e.key];
    if (!direction) return;
    e.preventDefault();
    e.stopPropagation();
    const step = e.shiftKey || e.key.startsWith('Page') ? 0.05 : 0.01;
    onChange(renderedFraction() + direction * step);
  };

  return (
    // biome-ignore lint/a11y/useSemanticElements: focusable resize handle (splitter pattern), not a static <hr>
    <div
      role="separator"
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      aria-label={label}
      aria-valuenow={Math.round((rendered ?? value ?? 0.5) * 100)}
      aria-valuemin={PANE_MIN * 100}
      aria-valuemax={PANE_MAX * 100}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onLostPointerCapture={endDrag}
      onKeyDown={onKeyDown}
      onDoubleClick={() => onChange(null)}
      className={cn(
        'group/divider absolute z-20 touch-none rounded-full outline-none',
        vertical ? 'inset-y-0 w-5 cursor-col-resize' : 'inset-x-0 h-4 cursor-row-resize',
        className,
      )}
    >
      <span
        aria-hidden
        className={cn(
          'pointer-events-none absolute rounded-full bg-brand opacity-0 transition-opacity duration-150',
          vertical
            ? 'inset-y-0 left-1/2 w-px -translate-x-1/2'
            : 'inset-x-0 top-1/2 h-px -translate-y-1/2',
          'group-hover/divider:opacity-100 group-focus-visible/divider:opacity-100',
          dragging && 'opacity-100',
        )}
      />
    </div>
  );
}
