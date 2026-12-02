import { DEFAULT_ENTER_ANIMATION, DEFAULT_EXIT_ANIMATION } from './defaults';
import type { ResolvedAnimation, WebWindowAnimation, WebWindowAnimationPreset } from './types';

type AnimatedPreset = Exclude<WebWindowAnimationPreset, 'none'>;

type PresetPhase = {
  keyframes: (element: HTMLElement) => Keyframe[];
  duration: number;
  easing: string;
};

const EASE_OUT_EXPO = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** Perspective scaled to the element so tall windows don't look exaggerated. */
const getPerspective = (element: HTMLElement) => `perspective(${Math.round(element.offsetHeight * 2.5)}px)`;

const PRESETS: Record<AnimatedPreset, { enter: PresetPhase; exit: PresetPhase }> = {
  fade: {
    enter: { keyframes: () => [{ opacity: 0 }, { opacity: 1 }], duration: 160, easing: 'ease-out' },
    exit: { keyframes: () => [{ opacity: 1 }, { opacity: 0 }], duration: 120, easing: 'ease-in' }
  },
  zoom: {
    enter: {
      keyframes: () => [
        { opacity: 0, transform: 'scale(0.95)' },
        { opacity: 1, transform: 'scale(1)' }
      ],
      duration: 180,
      easing: EASE_OUT_EXPO
    },
    exit: {
      keyframes: () => [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(0.95)' }
      ],
      duration: 130,
      easing: 'ease-in'
    }
  },
  'slide-up': {
    enter: {
      keyframes: () => [
        { opacity: 0, transform: 'translateY(16px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ],
      duration: 220,
      easing: EASE_OUT_EXPO
    },
    exit: {
      keyframes: () => [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(12px)' }
      ],
      duration: 140,
      easing: 'ease-in'
    }
  },
  pop: {
    enter: {
      keyframes: () => [
        { opacity: 0, transform: 'scale(0.85)' },
        { opacity: 1, transform: 'scale(1.03)', offset: 0.7 },
        { opacity: 1, transform: 'scale(1)' }
      ],
      duration: 260,
      easing: 'ease-out'
    },
    exit: {
      keyframes: () => [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(0.9)' }
      ],
      duration: 140,
      easing: 'ease-in'
    }
  },
  'flip-x': {
    enter: {
      keyframes: (element) => {
        const perspective = getPerspective(element);
        return [
          { opacity: 0, transform: `${perspective} rotateX(90deg)`, easing: 'ease-in' },
          { opacity: 1, transform: `${perspective} rotateX(-20deg)`, offset: 0.4, easing: 'ease-in' },
          { transform: `${perspective} rotateX(10deg)`, offset: 0.6 },
          { transform: `${perspective} rotateX(-5deg)`, offset: 0.8 },
          { opacity: 1, transform: `${perspective} rotateX(0deg)` }
        ];
      },
      duration: 480,
      easing: 'linear'
    },
    exit: {
      keyframes: (element) => {
        const perspective = getPerspective(element);
        return [
          { opacity: 1, transform: `${perspective} rotateX(0deg)` },
          { opacity: 1, transform: `${perspective} rotateX(-20deg)`, offset: 0.3 },
          { opacity: 0, transform: `${perspective} rotateX(90deg)` }
        ];
      },
      duration: 260,
      easing: 'ease-in'
    }
  }
};

const MINIMIZE_DURATION = 240;
const RESTORE_DURATION = 260;
const VIEW_CHANGE_DURATION = 220;

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

export const resolveAnimation = (animation: WebWindowAnimation): ResolvedAnimation => {
  if (animation === false) return { enter: 'none', exit: 'none' };
  if (typeof animation === 'string') return { enter: animation, exit: animation };
  return {
    enter: animation.enter ?? DEFAULT_ENTER_ANIMATION,
    exit: animation.exit ?? DEFAULT_EXIT_ANIMATION,
    duration: animation.duration
  };
};

/** How long the window stays in the DOM after closing starts (0 = remove immediately). */
export const getExitDuration = (animation: ResolvedAnimation): number => {
  if (animation.exit === 'none' || prefersReducedMotion()) return 0;
  return animation.duration ?? PRESETS[animation.exit].exit.duration;
};

const play = (element: HTMLElement, preset: WebWindowAnimationPreset, phase: 'enter' | 'exit', duration?: number) => {
  if (preset === 'none' || prefersReducedMotion() || typeof element.animate !== 'function') return null;
  const { keyframes, duration: presetDuration, easing } = PRESETS[preset][phase];
  const is3d = preset === 'flip-x';
  if (is3d) element.style.backfaceVisibility = 'hidden';

  const animation = element.animate(keyframes(element), {
    duration: duration ?? presetDuration,
    easing,
    fill: phase === 'exit' ? 'forwards' : 'none'
  });
  if (is3d) {
    animation.finished.then(
      () => element.style.removeProperty('backface-visibility'),
      () => element.style.removeProperty('backface-visibility')
    );
  }
  return animation;
};

export const playEnterAnimation = (element: HTMLElement, animation: ResolvedAnimation) =>
  play(element, animation.enter, 'enter', animation.duration);

export const playExitAnimation = (element: HTMLElement, animation: ResolvedAnimation) =>
  play(element, animation.exit, 'exit', animation.duration);

/** Keyframes that move `element` onto `target` (its dock button) while shrinking and fading. */
const getDockKeyframes = (element: HTMLElement, target: HTMLElement | null): Keyframe[] => {
  const from = element.getBoundingClientRect();
  let translate = 'translate(0px, 0px)';
  if (target) {
    const to = target.getBoundingClientRect();
    const deltaX = to.left + to.width / 2 - (from.left + from.width / 2);
    const deltaY = to.top + to.height / 2 - (from.top + from.height / 2);
    translate = `translate(${Math.round(deltaX * 0.9)}px, ${Math.round(deltaY * 0.9)}px)`;
  }
  return [
    { opacity: 1, transform: 'translate(0px, 0px) scale(1)' },
    { opacity: 0, transform: `${translate} scale(0.2)` }
  ];
};

/** `animation: false` (no config) or `'none'` for both directions turns off every frame animation. */
const isAnimationDisabled = (animation: ResolvedAnimation | undefined) =>
  !animation || (animation.enter === 'none' && animation.exit === 'none');

/**
 * Window slides into its dock button. The final frame is held (`fill: forwards`) so the window
 * stays invisible until it is hidden; `playRestoreAnimation` cancels it.
 */
export const playMinimizeAnimation = (element: HTMLElement, target: HTMLElement | null, animation: ResolvedAnimation | undefined) => {
  if (isAnimationDisabled(animation) || prefersReducedMotion() || typeof element.animate !== 'function') return null;
  return element.animate(getDockKeyframes(element, target), {
    duration: MINIMIZE_DURATION,
    easing: 'cubic-bezier(0.4, 0, 1, 1)',
    fill: 'forwards'
  });
};

/** Animations of this kind are tagged so a new view change can cancel a running one. */
const VIEW_CHANGE_ANIMATION_ID = 'rww-view-change';

/** Content stays hidden while the frame is most distorted, then fades in as it reaches its real size. */
const CONTENT_FADE_KEYFRAMES: Keyframe[] = [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }];

/** Browsers without the Web Animations API have no `getAnimations`: nothing can be running there. */
const getRunningAnimations = (element: Element): Animation[] =>
  typeof element.getAnimations === 'function' ? element.getAnimations() : [];

const cancelViewChangeAnimations = (elements: Element[]) => {
  for (const element of elements) {
    getRunningAnimations(element).forEach((running) => {
      if (running.id === VIEW_CHANGE_ANIMATION_ID) running.cancel();
    });
  }
};

/**
 * Maximize/restore transition (FLIP). The element is already at its final size; it is visually
 * moved back to `from` with translate + scale and animated to its real box. Only `transform`
 * animates, so content is laid out once and never re-rendered during the transition.
 * The frame's children (chrome header and content) fade in, so only the empty shell is seen scaling.
 */
export const playViewChangeAnimation = (element: HTMLElement, from: DOMRect, animation: ResolvedAnimation) => {
  const children = Array.from(element.children);
  cancelViewChangeAnimations([element, ...children]);
  if (isAnimationDisabled(animation) || prefersReducedMotion() || typeof element.animate !== 'function') return null;

  const to = element.getBoundingClientRect();
  if (!to.width || !to.height) return null;
  const scaleX = from.width / to.width;
  const scaleY = from.height / to.height;
  const deltaX = from.left - to.left;
  const deltaY = from.top - to.top;
  const isUnchanged = Math.abs(deltaX) < 1 && Math.abs(deltaY) < 1 && Math.abs(scaleX - 1) < 0.01 && Math.abs(scaleY - 1) < 0.01;
  if (isUnchanged) return null;

  const viewAnimation = element.animate(
    [
      { transformOrigin: '0 0', transform: `translate(${deltaX}px, ${deltaY}px) scale(${scaleX}, ${scaleY})` },
      { transformOrigin: '0 0', transform: 'translate(0px, 0px) scale(1, 1)' }
    ],
    { duration: VIEW_CHANGE_DURATION, easing: EASE_OUT_EXPO }
  );
  viewAnimation.id = VIEW_CHANGE_ANIMATION_ID;

  for (const child of children) {
    const fade = child.animate(CONTENT_FADE_KEYFRAMES, { duration: VIEW_CHANGE_DURATION, easing: 'linear' });
    fade.id = VIEW_CHANGE_ANIMATION_ID;
  }
  return viewAnimation;
};

/** Reverse of the minimize animation: the window grows out of its dock button. */
export const playRestoreAnimation = (element: HTMLElement, target: HTMLElement | null, animation: ResolvedAnimation | undefined) => {
  getRunningAnimations(element).forEach((running) => running.cancel());
  if (isAnimationDisabled(animation) || prefersReducedMotion() || typeof element.animate !== 'function') return null;
  return element.animate(getDockKeyframes(element, target).reverse(), {
    duration: RESTORE_DURATION,
    easing: 'cubic-bezier(0, 0, 0.2, 1)'
  });
};
