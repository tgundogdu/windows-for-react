import { useLayoutEffect, useRef, useState, type HTMLAttributes, type ReactNode, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../utils/cx';

export type PopoverSide = 'top' | 'bottom' | 'left' | 'right';

const OFFSET = 8;
const VIEWPORT_MARGIN = 8;

const OPPOSITE_SIDE: Record<PopoverSide, PopoverSide> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

type Position = { top: number; left: number; side: PopoverSide };

const clampToViewport = (value: number, size: number, viewport: number) =>
  Math.min(Math.max(value, VIEWPORT_MARGIN), Math.max(VIEWPORT_MARGIN, viewport - size - VIEWPORT_MARGIN));

/** Places the popover on `side` of the anchor; flips when it doesn't fit and clamps to the viewport. */
const computePosition = (anchor: DOMRect, popover: DOMRect, preferredSide: PopoverSide): Position => {
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const fits: Record<PopoverSide, boolean> = {
    top: anchor.top - OFFSET - popover.height >= VIEWPORT_MARGIN,
    bottom: anchor.bottom + OFFSET + popover.height <= viewportHeight - VIEWPORT_MARGIN,
    left: anchor.left - OFFSET - popover.width >= VIEWPORT_MARGIN,
    right: anchor.right + OFFSET + popover.width <= viewportWidth - VIEWPORT_MARGIN
  };
  const side = fits[preferredSide] || !fits[OPPOSITE_SIDE[preferredSide]] ? preferredSide : OPPOSITE_SIDE[preferredSide];

  if (side === 'top' || side === 'bottom') {
    return {
      side,
      top: side === 'top' ? anchor.top - OFFSET - popover.height : anchor.bottom + OFFSET,
      left: clampToViewport(anchor.left + anchor.width / 2 - popover.width / 2, popover.width, viewportWidth)
    };
  }
  return {
    side,
    left: side === 'left' ? anchor.left - OFFSET - popover.width : anchor.right + OFFSET,
    top: clampToViewport(anchor.top + anchor.height / 2 - popover.height / 2, popover.height, viewportHeight)
  };
};

type DockPopoverProps = Omit<HTMLAttributes<HTMLDivElement>, 'style'> & {
  anchorRef: RefObject<HTMLElement | null>;
  popoverRef?: RefObject<HTMLDivElement | null>;
  side: PopoverSide;
  zIndex: number;
  children: ReactNode;
};

/** Portal popover positioned next to a dock button (no positioning library). */
export const DockPopover = ({ anchorRef, popoverRef, side, zIndex, className, children, ...props }: DockPopoverProps) => {
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = popoverRef ?? ownRef;
  const [position, setPosition] = useState<Position | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const anchor = anchorRef.current;
      const popover = ref.current;
      if (anchor && popover) setPosition(computePosition(anchor.getBoundingClientRect(), popover.getBoundingClientRect(), side));
    };
    update();
    // Content changes (e.g. a window closed from the list) resize the popover.
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [anchorRef, ref, side]);

  return createPortal(
    <div
      ref={ref}
      data-side={position?.side ?? side}
      className={cx('rww-popover', className)}
      style={{
        top: position?.top ?? 0,
        left: position?.left ?? 0,
        visibility: position ? undefined : 'hidden',
        zIndex: `var(--rww-popover-z, ${zIndex})` as unknown as number
      }}
      {...props}
    >
      {children}
    </div>,
    document.body
  );
};
