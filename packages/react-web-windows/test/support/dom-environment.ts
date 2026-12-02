/**
 * Controllable stand-ins for what jsdom doesn't implement. Installed by `test/setup-dom.ts`;
 * tests import the controls (`setHostSize`, `animations`) from here.
 */

// ---------------------------------------------------------------------------------------------
// Layout: jsdom has no layout engine, so the host layer reports the size a test sets.
// ---------------------------------------------------------------------------------------------

const DEFAULT_HOST_SIZE = { width: 1200, height: 800 };
let hostSize = { ...DEFAULT_HOST_SIZE };

/** Size reported by the window layer (`[data-rww-layer]`); call before rendering the host. */
export const setHostSize = (width: number, height: number) => {
  hostSize = { width, height };
};

const isLayer = (element: Element) => element.hasAttribute('data-rww-layer');

// ---------------------------------------------------------------------------------------------
// Web Animations: every `element.animate()` returns a fake animation.
// `animations.mode = 'instant'` (default) finishes it right away; 'manual' keeps it running
// until the test calls `animations.finishAll()`.
// ---------------------------------------------------------------------------------------------

type FakeAnimation = Animation & { element: Element; keyframes: Keyframe[]; options: KeyframeAnimationOptions };

const running = new Set<FakeAnimation>();

export const animations = {
  mode: 'instant' as 'instant' | 'manual',
  /** Every animation created since the last reset, in order. */
  created: [] as FakeAnimation[],
  running: () => [...running],
  finishAll: () => [...running].forEach((animation) => animation.finish()),
  reset() {
    this.mode = 'instant';
    this.created = [];
    running.clear();
  }
};

const createFakeAnimation = (element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions): FakeAnimation => {
  let resolveFinished: (animation: Animation) => void = () => {};
  let rejectFinished: (error: unknown) => void = () => {};
  const finished = new Promise<Animation>((resolve, reject) => {
    resolveFinished = resolve;
    rejectFinished = reject;
  });
  // Cancelled animations reject `finished`; keep that from surfacing as an unhandled rejection.
  finished.catch(() => undefined);

  // A plain mutable object; it is handed out as an `Animation` (whose `playState` is read-only).
  const control = {
    element,
    keyframes,
    options,
    id: '',
    playState: 'running' as AnimationPlayState,
    finished,
    onfinish: null as ((this: Animation, event: AnimationPlaybackEvent) => unknown) | null,
    effect: { getTiming: () => ({ duration: options.duration }) },
    finish() {
      if (control.playState !== 'running') return;
      control.playState = 'finished';
      running.delete(animation);
      resolveFinished(animation);
      control.onfinish?.call(animation, {} as AnimationPlaybackEvent);
    },
    cancel() {
      if (control.playState !== 'running') return;
      control.playState = 'idle';
      running.delete(animation);
      rejectFinished(new DOMException('Animation cancelled', 'AbortError'));
    },
    pause() {},
    play() {}
  };
  const animation = control as unknown as FakeAnimation;

  running.add(animation);
  animations.created.push(animation);
  if (animations.mode === 'instant') queueMicrotask(() => animation.finish());
  return animation;
};

// ---------------------------------------------------------------------------------------------
// Install
// ---------------------------------------------------------------------------------------------

export const installDomEnvironment = () => {
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
    configurable: true,
    get(this: HTMLElement) {
      return isLayer(this) ? hostSize.width : 0;
    }
  });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
    configurable: true,
    get(this: HTMLElement) {
      return isLayer(this) ? hostSize.height : 0;
    }
  });

  // Tabbable detection skips elements without client rects (hidden ones); jsdom returns none for all.
  Element.prototype.getClientRects = function getClientRects(this: Element) {
    const isHidden = Boolean(this.closest('[style*="display: none"]'));
    return (isHidden ? [] : [new DOMRect(0, 0, 10, 10)]) as unknown as DOMRectList;
  };

  Element.prototype.animate = function animate(this: Element, keyframes, options) {
    const frames = Array.isArray(keyframes) ? keyframes : [];
    const timing = typeof options === 'number' ? { duration: options } : (options ?? {});
    return createFakeAnimation(this, frames as Keyframe[], timing);
  };
  Element.prototype.getAnimations = function getAnimations(this: Element) {
    return animations.running().filter((animation) => animation.element === this);
  };

  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;

  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false
  })) as unknown as typeof window.matchMedia;

  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (character) => `\\${character}`);
};

export const resetDomEnvironment = () => {
  hostSize = { ...DEFAULT_HOST_SIZE };
  animations.reset();
};
