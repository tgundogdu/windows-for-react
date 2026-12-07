import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from 'react';

const OPEN_DELAY = 150;
const CLOSE_DELAY = 250;

/**
 * Hover intent + click toggle for a dock button and its popover.
 * Opening waits a little and closing waits longer, so moving from the button to the popover keeps it open.
 */
export const useHoverPopover = (triggerRef: RefObject<HTMLElement | null>, popoverRef: RefObject<HTMLElement | null>) => {
  const [isOpen, setOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const schedule = useCallback((open: boolean) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setOpen(open), open ? OPEN_DELAY : CLOSE_DELAY);
  }, []);

  const close = useCallback(() => {
    clearTimeout(timerRef.current);
    setOpen(false);
  }, []);

  const toggle = useCallback(() => {
    clearTimeout(timerRef.current);
    setOpen((open) => !open);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  // Pointer down outside the trigger and the popover closes it.
  useEffect(() => {
    if (!isOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!triggerRef.current?.contains(target) && !popoverRef.current?.contains(target)) close();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [isOpen, close, triggerRef, popoverRef]);

  const hoverHandlers = {
    onMouseEnter: () => schedule(true),
    onMouseLeave: () => schedule(false)
  };

  return { isOpen, close, toggle, hoverHandlers };
};

/**
 * Arrow keys move between `[role="menuitem"]` elements (in RTL, Left moves forward and Right back);
 * Escape closes and returns focus to the trigger.
 */
export const handleMenuKeyDown = (
  event: ReactKeyboardEvent<HTMLElement>,
  close: () => void,
  triggerRef: RefObject<HTMLElement | null>
) => {
  const items = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]:not([disabled])')];
  const index = items.indexOf(document.activeElement as HTMLElement);
  const isRtl = event.currentTarget.closest('[dir]')?.getAttribute('dir') === 'rtl';
  const forwardKey = isRtl ? 'ArrowLeft' : 'ArrowRight';
  const backwardKey = isRtl ? 'ArrowRight' : 'ArrowLeft';

  if (event.key === 'ArrowDown' || event.key === forwardKey) {
    event.preventDefault();
    items[(index + 1) % items.length]?.focus();
  } else if (event.key === 'ArrowUp' || event.key === backwardKey) {
    event.preventDefault();
    items[(index - 1 + items.length) % items.length]?.focus();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    close();
    triggerRef.current?.focus();
  }
};
