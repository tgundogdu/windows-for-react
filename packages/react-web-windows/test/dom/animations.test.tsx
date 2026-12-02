import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WebWindowHost } from '../../src';
import { animations } from '../support/dom-environment';
import { createTestManager } from '../support/fixtures';

type TestManager = ReturnType<typeof createTestManager>;

/** Fade: enter 160ms (opacity 0 → 1), exit 120ms (opacity 1 → 0). */
const createAnimatedManager = () => createTestManager({ layout: { animation: 'fade' } });

const renderHost = (manager: TestManager) => render(<WebWindowHost manager={manager} />);

const open = (manager: TestManager, ...args: Parameters<TestManager['openWindow']>) => {
  let handle!: ReturnType<TestManager['openWindow']>;
  act(() => {
    handle = manager.openWindow(...args);
  });
  return handle;
};

const getFrame = (name = 'Plain') => screen.getByRole('dialog', { name, hidden: true });
/** The Rnd wrapper carries `display: none` for hidden (minimized) windows. */
const isHidden = (frame: HTMLElement) => frame.parentElement!.style.display === 'none';
const animationsOf = (element: Element) => animations.created.filter((animation) => animation.element === element);
const finishAll = () =>
  act(async () => {
    animations.finishAll();
  });

beforeEach(() => {
  animations.mode = 'manual';
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('enter and exit', () => {
  it('plays the enter animation when a window opens', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    open(manager, 'plain');

    const [enter] = animationsOf(getFrame());
    expect(enter.keyframes).toEqual([{ opacity: 0 }, { opacity: 1 }]);
    expect(enter.options).toMatchObject({ duration: 160, fill: 'none' });
    expect(animations.running()).toContain(enter);
    await finishAll();
  });

  it('uses a custom duration', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    open(manager, 'plain', {}, { animation: { enter: 'zoom', exit: 'zoom', duration: 50 } });

    const [enter] = animationsOf(getFrame());
    expect(enter.keyframes[0]).toMatchObject({ opacity: 0, transform: 'scale(0.95)' });
    expect(enter.options.duration).toBe(50);
    await finishAll();
  });

  it('plays the exit animation and removes the window after its duration', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain');
    await finishAll();
    const frame = getFrame();

    await act(async () => {
      await manager.closeWindow(handle.id, 'bye');
    });

    // The result resolves right away; the frame stays while the exit animation plays.
    await expect(handle.result).resolves.toBe('bye');
    expect(frame.getAttribute('data-status')).toBe('closing');
    expect(frame.parentElement!.classList.contains('rww-window-closing')).toBe(true);
    const exit = animationsOf(frame).at(-1)!;
    expect(exit.keyframes).toEqual([{ opacity: 1 }, { opacity: 0 }]);
    expect(exit.options).toMatchObject({ duration: 120, fill: 'forwards' });

    // Removed by the manager timer (exit duration + 50ms).
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('removes the closing window on the manager timer (fake timers)', async () => {
    vi.useFakeTimers();
    try {
      const manager = createAnimatedManager();
      renderHost(manager);
      const handle = open(manager, 'plain');

      await act(async () => {
        await manager.closeWindow(handle.id);
      });
      act(() => vi.advanceTimersByTime(169));
      expect(manager.getWindow(handle.id)?.status).toBe('closing');

      act(() => vi.advanceTimersByTime(1));
      expect(manager.getWindow(handle.id)).toBeUndefined();
      expect(screen.queryByRole('dialog')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("plays nothing with animation: 'none' and removes the window immediately", async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain', {}, { animation: 'none' });
    expect(animations.created).toHaveLength(0);

    await act(async () => {
      await manager.closeWindow(handle.id);
    });
    expect(animations.created).toHaveLength(0);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('plays nothing with animation: false', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain', {}, { animation: false });

    await act(async () => {
      await manager.closeWindow(handle.id);
    });
    expect(animations.created).toHaveLength(0);
  });

  it("plays no minimize/restore animation with animation: 'none'", async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain', {}, { animation: 'none' });

    await act(async () => manager.minimizeWindow(handle.id));
    await act(async () => manager.restoreWindow(handle.id));
    expect(animations.created).toHaveLength(0);
  });
});

describe('minimize and restore', () => {
  it('keeps the frame visible until the minimize animation finishes, then hides it', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain');
    await finishAll();
    const frame = getFrame();

    act(() => manager.minimizeWindow(handle.id));
    expect(frame.getAttribute('data-view')).toBe('minimized');
    expect(isHidden(frame)).toBe(false);
    const minimize = animationsOf(frame).at(-1)!;
    expect(minimize.options).toMatchObject({ duration: 240, fill: 'forwards' });
    expect(minimize.keyframes.at(-1)).toMatchObject({ opacity: 0 });

    await finishAll();
    expect(isHidden(frame)).toBe(true);
  });

  it('shows the frame again on restore and plays the restore animation', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain');
    await finishAll();
    const frame = getFrame();
    act(() => manager.minimizeWindow(handle.id));
    await finishAll();
    expect(isHidden(frame)).toBe(true);

    act(() => manager.restoreWindow(handle.id));
    expect(isHidden(frame)).toBe(false);
    expect(frame.getAttribute('data-view')).toBe('normal');
    const restore = animationsOf(frame).at(-1)!;
    expect(restore.options).toMatchObject({ duration: 260 });
    expect(restore.keyframes[0]).toMatchObject({ opacity: 0 });
    expect(restore.keyframes.at(-1)).toMatchObject({ opacity: 1 });
    expect(animations.running()).toContain(restore);
    await finishAll();
  });

  it('keeps the frame visible when restored before the minimize animation finished', async () => {
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain');
    await finishAll();
    const frame = getFrame();

    act(() => manager.minimizeWindow(handle.id));
    const minimize = animationsOf(frame).at(-1)!;
    act(() => manager.restoreWindow(handle.id));

    // The restore animation cancels the running minimize animation.
    expect(minimize.playState).toBe('idle');
    await finishAll();
    expect(isHidden(frame)).toBe(false);
    expect(frame.getAttribute('data-view')).toBe('normal');
  });

  it('starts hidden without an enter animation when restored from a snapshot as minimized', async () => {
    const source = createTestManager();
    act(() => {
      const handle = source.openWindow('plain');
      source.minimizeWindow(handle.id);
    });
    const snapshot = source.getLayoutSnapshot();
    expect(snapshot.windows[0].view).toBe('minimized');

    const manager = createAnimatedManager();
    renderHost(manager);
    act(() => manager.restoreLayout(snapshot));

    const frame = getFrame();
    expect(frame.getAttribute('data-view')).toBe('minimized');
    expect(isHidden(frame)).toBe(true);
    expect(animationsOf(frame)).toHaveLength(0);

    act(() => manager.focusWindow(snapshot.windows[0].id));
    expect(isHidden(frame)).toBe(false);
    expect(animationsOf(frame)).toHaveLength(1);
    await finishAll();
  });
});

describe('maximize and restore (view change)', () => {
  /** jsdom has no layout: report a rect that depends on the frame's current view. */
  const mockFrameRects = () =>
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      const view = this.getAttribute('data-view');
      if (view === 'maximized') return new DOMRect(8, 8, 1184, 784);
      if (view === 'normal') return new DOMRect(100, 100, 400, 300);
      return new DOMRect(0, 0, 0, 0);
    });
  const viewChangeAnimationsOf = (element: Element) =>
    animationsOf(element).filter((animation) => animation.id === 'rww-view-change');

  it('plays a FLIP animation from the previous rect when maximizing and restoring', async () => {
    mockFrameRects();
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain');
    await finishAll();
    const frame = getFrame();

    act(() => manager.maximizeWindow(handle.id));
    const [maximize] = viewChangeAnimationsOf(frame);
    expect(maximize).toBeDefined();
    expect(maximize.options.duration).toBe(220);
    expect(maximize.keyframes[0].transform).toContain('translate(92px, 92px)');
    expect(maximize.keyframes.at(-1)!.transform).toBe('translate(0px, 0px) scale(1, 1)');
    // The frame's children (header, content) fade in.
    for (const child of Array.from(frame.children)) {
      expect(viewChangeAnimationsOf(child)).toHaveLength(1);
    }
    await finishAll();

    act(() => manager.restoreWindow(handle.id));
    const restore = viewChangeAnimationsOf(frame)[1];
    expect(restore).toBeDefined();
    expect(restore.keyframes[0].transform).toContain('translate(-92px, -92px)');
    await finishAll();
  });

  it('cancels a running view change when the view changes again', () => {
    mockFrameRects();
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain');
    const frame = getFrame();

    act(() => manager.maximizeWindow(handle.id));
    const [first] = viewChangeAnimationsOf(frame);
    act(() => manager.restoreWindow(handle.id));

    expect(first.playState).toBe('idle');
    expect(viewChangeAnimationsOf(frame)[1].playState).toBe('running');
  });

  it('plays no view change animation when animations are disabled', () => {
    mockFrameRects();
    const manager = createAnimatedManager();
    renderHost(manager);
    const handle = open(manager, 'plain', {}, { animation: 'none' });

    act(() => manager.toggleMaximize(handle.id));
    act(() => manager.toggleMaximize(handle.id));
    expect(animations.created).toHaveLength(0);
  });
});
