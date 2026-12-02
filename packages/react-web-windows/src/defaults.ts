import type { WebWindowSize, WebWindowAnimationPreset, WebWindowLayout } from './types';

/** Also used when an animation object leaves `enter` or `exit` out. */
export const DEFAULT_ENTER_ANIMATION: WebWindowAnimationPreset = 'slide-up';
export const DEFAULT_EXIT_ANIMATION: WebWindowAnimationPreset = 'pop';

export const WEB_WINDOW_DEFAULT_LAYOUT: WebWindowLayout = {
  placement: 'cascade',
  gap: 8,
  cascadeOffset: 32,
  zIndex: 40,
  animation: { enter: DEFAULT_ENTER_ANIMATION, exit: DEFAULT_EXIT_ANIMATION }
};

export const DEFAULT_WINDOW_SIZE: WebWindowSize = { width: 640, height: 440 };

export const DEFAULT_MIN_SIZE: WebWindowSize = { width: 240, height: 160 };

/** Used before a host is mounted (or outside the browser). */
export const getFallbackBounds = (): WebWindowSize =>
  typeof window === 'undefined'
    ? { width: 1280, height: 800 }
    : { width: window.innerWidth, height: window.innerHeight };
