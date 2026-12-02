import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  playEnterAnimation,
  playExitAnimation,
  playMinimizeAnimation,
  playRestoreAnimation,
  playViewChangeAnimation,
  resolveAnimation
} from '../../src/animations';
import type { ResolvedAnimation, WebWindowAnimationPreset } from '../../src/types';
import { animations } from '../support/dom-environment';

/** jsdom has no layout: give an element a fixed box. */
const setRect = (element: HTMLElement, rect: DOMRect) => vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(rect);

const createElement = (offsetHeight = 0) => {
  const element = document.createElement('div');
  Object.defineProperty(element, 'offsetHeight', { configurable: true, value: offsetHeight });
  return element;
};

const flushPromises = () => new Promise((resolve) => setTimeout(resolve));

const mockReducedMotion = () =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: query.includes('reduce'), media: query }) as MediaQueryList
  );

beforeEach(() => {
  animations.mode = 'manual';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('preset keyframes', () => {
  type PresetCase = [preset: Exclude<WebWindowAnimationPreset, 'none'>, firstFrame: Keyframe, lastFrame: Keyframe, duration: number];

  const enterCases: PresetCase[] = [
    ['fade', { opacity: 0 }, { opacity: 1 }, 160],
    ['zoom', { opacity: 0, transform: 'scale(0.95)' }, { opacity: 1, transform: 'scale(1)' }, 180],
    ['slide-up', { opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }, 220],
    ['pop', { opacity: 0, transform: 'scale(0.85)' }, { opacity: 1, transform: 'scale(1)' }, 260],
    ['flip-x', { opacity: 0, transform: 'perspective(500px) rotateX(90deg)' }, { opacity: 1, transform: 'perspective(500px) rotateX(0deg)' }, 480]
  ];

  const exitCases: PresetCase[] = [
    ['fade', { opacity: 1 }, { opacity: 0 }, 120],
    ['zoom', { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.95)' }, 130],
    ['slide-up', { opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(12px)' }, 140],
    ['pop', { opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(0.9)' }, 140],
    ['flip-x', { opacity: 1, transform: 'perspective(500px) rotateX(0deg)' }, { opacity: 0, transform: 'perspective(500px) rotateX(90deg)' }, 260]
  ];

  it.each(enterCases)('%s enter', (preset, firstFrame, lastFrame, duration) => {
    const animation = playEnterAnimation(createElement(200), resolveAnimation(preset)) as unknown as (typeof animations.created)[number];

    expect(animation.keyframes[0]).toMatchObject(firstFrame);
    expect(animation.keyframes.at(-1)).toMatchObject(lastFrame);
    expect(animation.options).toMatchObject({ duration, fill: 'none' });
  });

  it.each(exitCases)('%s exit', (preset, firstFrame, lastFrame, duration) => {
    const animation = playExitAnimation(createElement(200), resolveAnimation(preset)) as unknown as (typeof animations.created)[number];

    expect(animation.keyframes[0]).toMatchObject(firstFrame);
    expect(animation.keyframes.at(-1)).toMatchObject(lastFrame);
    // The final frame is held so the window stays invisible until it is removed.
    expect(animation.options).toMatchObject({ duration, fill: 'forwards' });
  });

  it('scales the flip-x perspective with the element height', () => {
    playEnterAnimation(createElement(80), resolveAnimation('flip-x'));
    expect(animations.created[0].keyframes[0].transform).toBe('perspective(200px) rotateX(90deg)');
  });

  it('applies a duration override to every preset', () => {
    playEnterAnimation(createElement(), { enter: 'pop', exit: 'pop', duration: 42 });
    playExitAnimation(createElement(), { enter: 'pop', exit: 'pop', duration: 42 });
    expect(animations.created.map((animation) => animation.options.duration)).toEqual([42, 42]);
  });

  it("plays nothing for the 'none' preset", () => {
    expect(playEnterAnimation(createElement(), { enter: 'none', exit: 'fade' })).toBeNull();
    expect(playExitAnimation(createElement(), { enter: 'fade', exit: 'none' })).toBeNull();
    expect(animations.created).toHaveLength(0);
  });
});

describe('flip-x backface visibility', () => {
  it('hides the back face while running and clears it when the animation finishes', async () => {
    const element = createElement(200);
    const animation = playEnterAnimation(element, resolveAnimation('flip-x'))!;
    expect(element.style.backfaceVisibility).toBe('hidden');

    animation.finish();
    await flushPromises();
    expect(element.style.backfaceVisibility).toBe('');
  });

  it('clears it when the animation is cancelled', async () => {
    const element = createElement(200);
    const animation = playExitAnimation(element, resolveAnimation('flip-x'))!;

    animation.cancel();
    await flushPromises();
    expect(element.style.backfaceVisibility).toBe('');
  });

  it('is not set by 2D presets', () => {
    const element = createElement(200);
    playEnterAnimation(element, resolveAnimation('zoom'));
    expect(element.style.backfaceVisibility).toBe('');
  });
});

describe('minimize and restore keyframes', () => {
  const FADE: ResolvedAnimation = { enter: 'fade', exit: 'fade' };

  /** Window centered at (200, 150); dock button centered at (520, 720). */
  const createWindowAndDockButton = () => {
    const element = createElement();
    const target = createElement();
    setRect(element, new DOMRect(100, 100, 200, 100));
    setRect(target, new DOMRect(500, 700, 40, 40));
    return { element, target };
  };

  it('moves the window 90% of the way to its dock button while shrinking', () => {
    const { element, target } = createWindowAndDockButton();
    playMinimizeAnimation(element, target, FADE);

    const [minimize] = animations.created;
    expect(minimize.keyframes).toEqual([
      { opacity: 1, transform: 'translate(0px, 0px) scale(1)' },
      { opacity: 0, transform: 'translate(288px, 513px) scale(0.2)' }
    ]);
    expect(minimize.options).toMatchObject({ duration: 240, fill: 'forwards' });
  });

  it('shrinks in place without a dock button', () => {
    const { element } = createWindowAndDockButton();
    playMinimizeAnimation(element, null, FADE);
    expect(animations.created[0].keyframes.at(-1)).toEqual({ opacity: 0, transform: 'translate(0px, 0px) scale(0.2)' });
  });

  it('restores with the reversed keyframes and cancels the running minimize animation', () => {
    const { element, target } = createWindowAndDockButton();
    const minimize = playMinimizeAnimation(element, target, FADE)!;
    playRestoreAnimation(element, target, FADE);

    expect(minimize.playState).toBe('idle');
    const restore = animations.created[1];
    expect(restore.keyframes[0]).toEqual({ opacity: 0, transform: 'translate(288px, 513px) scale(0.2)' });
    expect(restore.keyframes.at(-1)).toEqual({ opacity: 1, transform: 'translate(0px, 0px) scale(1)' });
    expect(restore.options.duration).toBe(260);
  });

  it.each([undefined, { enter: 'none', exit: 'none' } as ResolvedAnimation])('plays nothing with animation %o', (animation) => {
    const { element, target } = createWindowAndDockButton();
    expect(playMinimizeAnimation(element, target, animation)).toBeNull();
    expect(playRestoreAnimation(element, target, animation)).toBeNull();
    expect(animations.created).toHaveLength(0);
  });

  it('restore still cancels a running animation when animations are off', () => {
    const { element, target } = createWindowAndDockButton();
    const minimize = playMinimizeAnimation(element, target, FADE)!;
    playRestoreAnimation(element, target, undefined);
    expect(minimize.playState).toBe('idle');
  });
});

describe('view change (FLIP) edge cases', () => {
  const FADE: ResolvedAnimation = { enter: 'fade', exit: 'fade' };

  it('plays nothing when the element has no size yet', () => {
    const element = createElement();
    setRect(element, new DOMRect(0, 0, 0, 0));
    expect(playViewChangeAnimation(element, new DOMRect(10, 10, 200, 100), FADE)).toBeNull();
    expect(animations.created).toHaveLength(0);
  });

  it('plays nothing when the rect did not change (below 1px / 1%)', () => {
    const element = createElement();
    setRect(element, new DOMRect(100, 100, 400, 300));
    expect(playViewChangeAnimation(element, new DOMRect(100.5, 99.5, 401, 300), FADE)).toBeNull();
    expect(animations.created).toHaveLength(0);
  });

  it('cancels a running view change on the element and its children even when it plays nothing', () => {
    const element = createElement();
    const child = element.appendChild(document.createElement('div'));
    const rect = setRect(element, new DOMRect(100, 100, 400, 300));
    playViewChangeAnimation(element, new DOMRect(0, 0, 800, 600), FADE);
    const [frameAnimation, childFade] = animations.created;

    rect.mockReturnValue(new DOMRect(0, 0, 0, 0));
    playViewChangeAnimation(element, new DOMRect(0, 0, 800, 600), FADE);

    expect(childFade.element).toBe(child);
    expect([frameAnimation.playState, childFade.playState]).toEqual(['idle', 'idle']);
  });
});

describe('reduced motion and missing Web Animations', () => {
  it('plays no animation at all when the user prefers reduced motion', () => {
    mockReducedMotion();
    const element = createElement();
    setRect(element, new DOMRect(100, 100, 400, 300));
    const animation = resolveAnimation('pop');

    expect(playEnterAnimation(element, animation)).toBeNull();
    expect(playExitAnimation(element, animation)).toBeNull();
    expect(playMinimizeAnimation(element, null, animation)).toBeNull();
    expect(playRestoreAnimation(element, null, animation)).toBeNull();
    expect(playViewChangeAnimation(element, new DOMRect(0, 0, 800, 600), animation)).toBeNull();
    expect(animations.created).toHaveLength(0);
  });

  it('plays nothing when element.animate is not available', () => {
    const element = createElement();
    Object.defineProperty(element, 'animate', { configurable: true, value: undefined });
    setRect(element, new DOMRect(100, 100, 400, 300));
    const animation = resolveAnimation('pop');

    expect(playEnterAnimation(element, animation)).toBeNull();
    expect(playMinimizeAnimation(element, null, animation)).toBeNull();
    expect(playViewChangeAnimation(element, new DOMRect(0, 0, 800, 600), animation)).toBeNull();
  });

  it('does not throw without the Web Animations API (no animate, no getAnimations)', () => {
    const element = createElement();
    element.appendChild(document.createElement('div'));
    Object.defineProperty(element, 'animate', { configurable: true, value: undefined });
    Object.defineProperty(element, 'getAnimations', { configurable: true, value: undefined });
    Object.defineProperty(element.firstChild!, 'getAnimations', { configurable: true, value: undefined });
    setRect(element, new DOMRect(100, 100, 400, 300));
    const animation = resolveAnimation('pop');

    expect(playRestoreAnimation(element, null, animation)).toBeNull();
    expect(playViewChangeAnimation(element, new DOMRect(0, 0, 800, 600), animation)).toBeNull();
  });
});
