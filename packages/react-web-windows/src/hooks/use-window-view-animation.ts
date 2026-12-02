import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  playEnterAnimation,
  playExitAnimation,
  playMinimizeAnimation,
  playRestoreAnimation,
  playViewChangeAnimation
} from '../animations';
import type { AnyWebWindowManager } from '../manager/types';
import type { ResolvedAnimation, WebWindowStatus, WebWindowView } from '../types';

type UseWindowViewAnimationArgs = {
  frameRef: RefObject<HTMLElement | null>;
  manager: AnyWebWindowManager;
  id: string;
  view: WebWindowView | undefined;
  status: WebWindowStatus | undefined;
  animation: ResolvedAnimation | undefined;
};

/**
 * Plays every frame animation and owns the "hidden" state of minimized windows:
 * - mount: enter animation (skipped for windows that start minimized)
 * - close: exit animation (the manager removes the window when it ends)
 * - normal ↔ maximized: FLIP from the rect measured right before the change
 * - minimize: slide into the dock button, then hide; restore: show, then grow out of it
 *
 * Effects list all their dependencies; each one checks what actually changed, so extra runs are no-ops.
 */
export const useWindowViewAnimation = ({ frameRef, manager, id, view, status, animation }: UseWindowViewAnimationArgs) => {
  // Hidden = minimized and its minimize animation has finished (windows can also start minimized).
  const [isMinimizeDone, setMinimizeDone] = useState(() => view === 'minimized');
  const [trackedView, setTrackedView] = useState(view);
  if (trackedView !== view) {
    // Adjusting state during render (instead of in an effect): a new minimize starts visible.
    setTrackedView(view);
    if (view === 'minimized') setMinimizeDone(false);
  }
  const isHidden = view === 'minimized' && isMinimizeDone;

  const hasEnteredRef = useRef(false);
  const previousViewRef = useRef(view);
  /** Rect right before a normal ↔ maximized change: the "first" step of the FLIP animation. */
  const viewChangeFromRef = useRef<DOMRect | null>(null);
  /** Cancels hiding the frame when a minimize animation is interrupted (restored again, or unmounted). */
  const cancelPendingHideRef = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (hasEnteredRef.current || !frame || !animation) return;
    hasEnteredRef.current = true;
    if (!isHidden) playEnterAnimation(frame, animation);
  }, [frameRef, animation, isHidden]);

  useLayoutEffect(() => {
    if (status === 'closing' && frameRef.current && animation) playExitAnimation(frameRef.current, animation);
  }, [frameRef, status, animation]);

  // Store listeners run synchronously inside `setState`, before React commits the new size,
  // so the frame can be measured where it still is (including a running transition).
  useEffect(
    () =>
      manager.store.subscribe((state, previousState) => {
        const nextView = state.windows[id]?.view;
        const previousView = previousState.windows[id]?.view;
        const isMaximizeToggle = nextView !== previousView && nextView !== 'minimized' && previousView !== 'minimized';
        if (isMaximizeToggle && frameRef.current) viewChangeFromRef.current = frameRef.current.getBoundingClientRect();
      }),
    [manager, id, frameRef]
  );

  useLayoutEffect(() => {
    const previousView = previousViewRef.current;
    if (previousView === view) return;
    previousViewRef.current = view;
    cancelPendingHideRef.current?.();
    cancelPendingHideRef.current = null;

    const frame = frameRef.current;
    if (!frame || status === 'closing') return;

    // Normal ↔ maximized: the frame already has its final size; animate from the measured rect.
    if (view !== 'minimized' && previousView !== 'minimized') {
      const from = viewChangeFromRef.current;
      viewChangeFromRef.current = null;
      if (from && animation) playViewChangeAnimation(frame, from, animation);
      return;
    }

    if (view === 'minimized') {
      const minimizeAnimation = playMinimizeAnimation(frame, manager.getDockTarget(id), animation);
      if (!minimizeAnimation) {
        setMinimizeDone(true);
        return;
      }
      let isCancelled = false;
      cancelPendingHideRef.current = () => {
        isCancelled = true;
      };
      minimizeAnimation.finished.then(
        () => !isCancelled && setMinimizeDone(true),
        () => undefined
      );
      return;
    }

    // Restored from minimized: `isHidden` is already false in this commit, so the frame is visible again.
    playRestoreAnimation(frame, manager.getDockTarget(id), animation);
  }, [frameRef, manager, id, view, status, animation]);

  useLayoutEffect(() => () => cancelPendingHideRef.current?.(), []);

  return { isHidden };
};
