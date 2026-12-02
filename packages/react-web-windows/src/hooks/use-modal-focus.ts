import { useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { wrapTabFocus } from '../utils/focus';

/**
 * Focus handling for modal windows:
 * - Tab / Shift+Tab wrap inside the window instead of reaching the page behind it.
 * - On close, focus returns to the element that was focused when the modal opened.
 *
 * Focus that leaves the modal some other way (page, body, lower windows) is pulled back by the host.
 */
export const useModalFocus = (frameRef: RefObject<HTMLElement | null>, isModal: boolean, isClosing: boolean) => {
  // Captured during the first render, before `autoFocus` inside the window moves focus.
  const [returnTarget] = useState(() =>
    isModal && typeof document !== 'undefined' ? (document.activeElement as HTMLElement | null) : null
  );
  const hasRestoredRef = useRef(false);

  // Only reads stable values (state and refs), so the closures of both effects below stay valid.
  const restoreFocus = () => {
    if (hasRestoredRef.current || !returnTarget?.isConnected) return;
    hasRestoredRef.current = true;
    const active = document.activeElement;
    // Leave focus alone if the user already moved it somewhere else on purpose.
    const isFocusInWindow = !active || active === document.body || Boolean(frameRef.current?.contains(active));
    if (isFocusInWindow) returnTarget.focus({ preventScroll: true });
  };

  // Restore as soon as the close starts (exit animation), or on unmount when there is no animation.
  useLayoutEffect(() => {
    if (isClosing) restoreFocus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isClosing]);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    return () => {
      // StrictMode replays effects without removing the DOM; only a real unmount detaches the frame.
      queueMicrotask(() => {
        if (!frame?.isConnected) restoreFocus();
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleKeyDown = (event: KeyboardEvent) => {
    if (!isModal || event.key !== 'Tab') return;
    const frame = frameRef.current;
    // Popovers portaled out of the window (selects, menus) manage their own keyboard focus.
    if (!frame || !frame.contains(event.target as Node)) return;
    wrapTabFocus(frame, event);
  };

  return { handleKeyDown };
};
