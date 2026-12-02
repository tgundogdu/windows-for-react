import { useLayoutEffect, useState, type RefObject } from 'react';
import type { AnyWebWindowManager } from '../manager/types';

type UseAspectRatioLockArgs = {
  frameRef: RefObject<HTMLElement | null>;
  contentRef: RefObject<HTMLElement | null>;
  manager: AnyWebWindowManager;
  id: string;
  /** Resolved `config.aspectRatio`: a ratio, `true` (keep the initial ratio) or `null` (off). */
  aspectRatio: number | true | null | undefined;
};

/**
 * The ratio applies to the content area, not the whole frame: measures the chrome height
 * (title bar) so the resize lock can add it, and fits the initial height to the ratio.
 */
export const useAspectRatioLock = ({ frameRef, contentRef, manager, id, aspectRatio }: UseAspectRatioLockArgs) => {
  const [chromeHeight, setChromeHeight] = useState(0);
  const [initialRatio, setInitialRatio] = useState<number | null>(null);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const content = contentRef.current;
    const instance = manager.getWindow(id);
    if (!aspectRatio || !frame || !content || !instance) return;

    const extraHeight = frame.offsetHeight - content.offsetHeight;
    setChromeHeight(extraHeight);

    if (aspectRatio === true) {
      setInitialRatio((current) => current ?? content.offsetWidth / Math.max(content.offsetHeight, 1));
      return;
    }
    const fittedHeight = Math.round(instance.rect.width / aspectRatio + extraHeight);
    if (instance.view === 'normal' && Math.abs(fittedHeight - instance.rect.height) > 1) {
      manager.updateWindow(id, { height: fittedHeight });
    }
  }, [frameRef, contentRef, manager, id, aspectRatio]);

  const lockedRatio = aspectRatio === true ? initialRatio : (aspectRatio ?? null);
  return { lockedRatio, chromeHeight };
};
