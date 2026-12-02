const TABBABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

/** Keyboard-reachable elements inside `container`, in DOM order (hidden and inert ones excluded). */
export const getTabbableElements = (container: HTMLElement): HTMLElement[] =>
  Array.from(container.querySelectorAll<HTMLElement>(TABBABLE_SELECTOR)).filter(
    (element) => element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert]')
  );

/** Focuses the first tabbable element, or the container itself when there is none. */
export const focusFirstTabbable = (container: HTMLElement) => {
  const [first] = getTabbableElements(container);
  (first ?? container).focus({ preventScroll: true });
};

/** Keeps Tab / Shift+Tab inside `container` by wrapping at both ends. Returns true when it moved focus. */
export const wrapTabFocus = (container: HTMLElement, event: { shiftKey: boolean; preventDefault: () => void }) => {
  const tabbables = getTabbableElements(container);
  const active = document.activeElement;
  if (tabbables.length === 0) {
    event.preventDefault();
    container.focus({ preventScroll: true });
    return true;
  }
  const first = tabbables[0];
  const last = tabbables[tabbables.length - 1];
  if (event.shiftKey && (active === first || active === container)) {
    event.preventDefault();
    last.focus({ preventScroll: true });
    return true;
  }
  if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus({ preventScroll: true });
    return true;
  }
  return false;
};
