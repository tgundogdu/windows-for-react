import { afterEach, describe, expect, it, vi } from 'vitest';
import { createWebWindows, defineWebWindowRegistry, WEB_WINDOW_DEFAULT_LAYOUT, type WebWindowManager } from '../../src';
import { Optional, Plain, createTestManager } from '../support/fixtures';

/** Bounds used outside the browser (`getFallbackBounds`). */
const NODE_BOUNDS = { width: 1280, height: 800 };
const GAP = WEB_WINDOW_DEFAULT_LAYOUT.gap;

const openIds = (manager: WebWindowManager) =>
  manager.store
    .getState()
    .order.filter((id) => manager.store.getState().windows[id].status === 'open');

const stateOf = (manager: WebWindowManager) => manager.store.getState();

afterEach(() => {
  vi.useRealTimers();
});

describe('openWindow / openByKey', () => {
  it('generates a unique id per call, prefixed with the key', () => {
    const manager = createTestManager();
    const first = manager.openWindow('plain');
    const second = manager.openWindow('plain');

    expect(first.id).not.toBe(second.id);
    expect(first.id.startsWith('plain-')).toBe(true);
    expect(openIds(manager)).toEqual([first.id, second.id]);
  });

  it('stores props, key, view and open status on the instance', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('greeting', { name: 'Ada' });
    const instance = manager.getWindow(handle.id)!;

    expect(instance.key).toBe('greeting');
    expect(instance.props).toEqual({ name: 'Ada' });
    expect(instance.status).toBe('open');
    expect(instance.view).toBe('normal');
    expect(instance.restoreView).toBe('normal');
    expect(instance.config.title).toBe('Greeting');
  });

  it('defaults props to an empty object', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('optional');
    expect(manager.getWindow(handle.id)!.props).toEqual({});
  });

  it('makes the new window active and topmost', () => {
    const manager = createTestManager();
    manager.openWindow('plain');
    const second = manager.openWindow('plain');
    expect(stateOf(manager).activeId).toBe(second.id);
  });

  it('throws for an unknown key', () => {
    const manager = createTestManager();
    expect(() => manager.openByKey('missing' as never)).toThrow('Unknown window key "missing"');
  });

  it('openByKey opens like openWindow', () => {
    const manager = createTestManager();
    const handle = manager.openByKey('greeting', { name: 'Grace' }, { title: 'Custom' });
    const instance = manager.getWindow(handle.id)!;
    expect(instance.props).toEqual({ name: 'Grace' });
    expect(instance.config.title).toBe('Custom');
  });

  it('opens maximized when view is maximized', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { view: 'maximized' });
    const instance = manager.getWindow(handle.id)!;
    expect(instance.view).toBe('maximized');
    expect(instance.restoreView).toBe('maximized');
  });

  it('merges options with precedence call > entry defaults > manager defaults', () => {
    const registry = defineWebWindowRegistry({
      withDefaults: { component: Plain, title: 'Entry title', defaults: { width: 400, height: 300, resizable: false } },
      bare: { component: Plain, title: 'Bare' }
    });
    const manager = createWebWindows({
      registry,
      layout: { animation: false },
      defaults: { width: 500, height: 350, closable: false, resizable: true, maximizable: false }
    });

    const fromManager = manager.getWindow(manager.openWindow('bare').id)!;
    expect(fromManager.rect).toMatchObject({ width: 500, height: 350 });
    expect(fromManager.config.closable).toBe(false);
    expect(fromManager.config.maximizable).toBe(false);

    const fromEntry = manager.getWindow(manager.openWindow('withDefaults').id)!;
    expect(fromEntry.rect).toMatchObject({ width: 400, height: 300 });
    expect(fromEntry.config.resizable).toBe(false);
    expect(fromEntry.config.closable).toBe(false);

    const fromCall = manager.getWindow(manager.openWindow('withDefaults', {}, { width: 320, resizable: true }).id)!;
    expect(fromCall.rect).toMatchObject({ width: 320, height: 300 });
    expect(fromCall.config.resizable).toBe(true);
  });

  it('uses the default window size when no size is given', () => {
    const manager = createTestManager();
    const instance = manager.getWindow(manager.openWindow('plain').id)!;
    expect(instance.rect).toMatchObject({ width: 640, height: 440 });
  });

  it('uses explicit x/y/width/height', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { x: 100, y: 50, width: 300, height: 200 });
    expect(manager.getWindow(handle.id)!.rect).toEqual({ x: 100, y: 50, width: 300, height: 200 });
  });

  it('clamps the initial rect into the bounds', () => {
    const manager = createTestManager();
    const offscreen = manager.openWindow('plain', {}, { x: 5000, y: -100, width: 300, height: 200 });
    expect(manager.getWindow(offscreen.id)!.rect).toEqual({
      x: NODE_BOUNDS.width - 300 - GAP,
      y: GAP,
      width: 300,
      height: 200
    });

    const huge = manager.openWindow('plain', {}, { x: 0, y: 0, width: 5000, height: 5000 });
    expect(manager.getWindow(huge.id)!.rect).toEqual({
      x: GAP,
      y: GAP,
      width: NODE_BOUNDS.width - GAP * 2,
      height: NODE_BOUNDS.height - GAP * 2
    });
  });

  it('places windows without x/y inside the bounds', () => {
    const manager = createTestManager();
    for (let index = 0; index < 5; index++) {
      const { rect } = manager.getWindow(manager.openWindow('plain').id)!;
      expect(rect.x).toBeGreaterThanOrEqual(GAP);
      expect(rect.y).toBeGreaterThanOrEqual(GAP);
      expect(rect.x + rect.width).toBeLessThanOrEqual(NODE_BOUNDS.width - GAP);
      expect(rect.y + rect.height).toBeLessThanOrEqual(NODE_BOUNDS.height - GAP);
    }
  });

  it('positions an anchored window from its anchor (registry defaults)', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('dialog', { message: 'Sure?' });
    const instance = manager.getWindow(handle.id)!;
    expect(instance.rect).toEqual({ x: (1280 - 300) / 2, y: (800 - 150) / 2, width: 300, height: 150 });
    expect(instance.config.layer).toBe('modal');
    expect(instance.config.showInDock).toBe(false);
  });
});

describe('fixed ids', () => {
  it('focuses the existing window on a second open with the same id', () => {
    const manager = createTestManager();
    const first = manager.openWindow('greeting', { name: 'Ada' }, { id: 'single' });
    manager.openWindow('plain');
    const second = manager.openWindow('greeting', { name: 'Other' }, { id: 'single', title: 'Ignored' });

    expect(second.id).toBe(first.id);
    expect(second.result).toBe(first.result);
    expect(openIds(manager)).toHaveLength(2);
    expect(stateOf(manager).activeId).toBe('single');
    expect(stateOf(manager).order.at(-1)).toBe('single');
    expect(manager.getWindow('single')!.props).toEqual({ name: 'Ada' });
    expect(manager.getWindow('single')!.config.title).toBe('Greeting');
  });

  it('restores a minimized window when it is opened again by id', () => {
    const manager = createTestManager();
    manager.openWindow('plain', {}, { id: 'single' });
    manager.minimizeWindow('single');
    manager.openWindow('plain', {}, { id: 'single' });
    expect(manager.getWindow('single')!.view).toBe('normal');
  });

  it("replaces props and title with ifExists: 'update'", () => {
    const manager = createTestManager();
    manager.openWindow('greeting', { name: 'Ada' }, { id: 'single' });
    const handle = manager.openWindow('greeting', { name: 'Grace' }, { id: 'single', ifExists: 'update', title: 'Updated' });

    expect(handle.id).toBe('single');
    const instance = manager.getWindow('single')!;
    expect(instance.props).toEqual({ name: 'Grace' });
    expect(instance.config.title).toBe('Updated');
    expect(manager.getLayoutSnapshot().windows[0].options.title).toBe('Updated');
  });

  it("keeps the title with ifExists: 'update' when no title is passed", () => {
    const manager = createTestManager();
    manager.openWindow('greeting', { name: 'Ada' }, { id: 'single', title: 'First' });
    manager.openWindow('greeting', { name: 'Grace' }, { id: 'single', ifExists: 'update' });
    expect(manager.getWindow('single')!.config.title).toBe('First');
  });

  it('replaces a window with the same id that is still closing', async () => {
    vi.useFakeTimers();
    const manager = createTestManager({ layout: { animation: 'fade' } });
    const first = manager.openWindow('greeting', { name: 'Ada' }, { id: 'single' });
    await manager.closeWindow('single', 'old');
    expect(manager.getWindow('single')!.status).toBe('closing');

    const second = manager.openWindow('greeting', { name: 'Grace' }, { id: 'single' });
    expect(second.result).not.toBe(first.result);
    expect(manager.getWindow('single')).toMatchObject({ status: 'open', props: { name: 'Grace' } });

    // The pending removal timer of the old window must not remove the new one.
    vi.advanceTimersByTime(1000);
    expect(manager.isOpen('single')).toBe(true);
    await expect(first.result).resolves.toBe('old');
  });
});

describe('maxInstances', () => {
  it('focuses the most recent window and calls onLimitExceeded when the limit is reached', () => {
    const onLimitExceeded = vi.fn();
    const manager = createTestManager({ onLimitExceeded });
    const first = manager.openWindow('limited');
    const second = manager.openWindow('limited');
    manager.openWindow('plain');

    const third = manager.openWindow('limited');

    expect(third.id).toBe(second.id);
    expect(openIds(manager).filter((id) => manager.getWindow(id)!.key === 'limited')).toEqual([first.id, second.id]);
    expect(stateOf(manager).activeId).toBe(second.id);
    expect(onLimitExceeded).toHaveBeenCalledTimes(1);
    expect(onLimitExceeded).toHaveBeenCalledWith({ key: 'limited', maxInstances: 2, focusedId: second.id });
  });

  it('allows a new window again after one is closed', async () => {
    const onLimitExceeded = vi.fn();
    const manager = createTestManager({ onLimitExceeded });
    const first = manager.openWindow('limited');
    manager.openWindow('limited');
    await manager.closeWindow(first.id);

    const next = manager.openWindow('limited');
    expect(manager.isOpen(next.id)).toBe(true);
    expect(onLimitExceeded).not.toHaveBeenCalled();
  });

  it('does not count closing windows', async () => {
    vi.useFakeTimers();
    const manager = createTestManager({ layout: { animation: 'fade' } });
    const first = manager.openWindow('limited');
    manager.openWindow('limited');
    await manager.closeWindow(first.id);

    const next = manager.openWindow('limited');
    expect(next.id).not.toBe(first.id);
    expect(manager.isOpen(next.id)).toBe(true);
  });

  it('works without onLimitExceeded', () => {
    const manager = createTestManager();
    manager.openWindow('limited');
    const second = manager.openWindow('limited');
    expect(manager.openWindow('limited').id).toBe(second.id);
  });
});

describe('closeWindow', () => {
  it('resolves the result, calls onClose and removes the window', async () => {
    const onClose = vi.fn();
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { onClose });

    await expect(manager.closeWindow(handle.id, { ok: true })).resolves.toBe(true);
    await expect(handle.result).resolves.toEqual({ ok: true });
    expect(onClose).toHaveBeenCalledWith({ ok: true });
    expect(manager.getWindow(handle.id)).toBeUndefined();
    expect(manager.isOpen(handle.id)).toBe(false);
    expect(stateOf(manager).order).toEqual([]);
    expect(stateOf(manager).activeId).toBeNull();
  });

  it('resolves with undefined when no result is passed', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain');
    await manager.closeWindow(handle.id);
    await expect(handle.result).resolves.toBeUndefined();
  });

  it('returns false for unknown and already closed ids', async () => {
    const onClose = vi.fn();
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { onClose });

    await expect(manager.closeWindow('nope')).resolves.toBe(false);
    await manager.closeWindow(handle.id, 1);
    await expect(manager.closeWindow(handle.id, 2)).resolves.toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    await expect(handle.result).resolves.toBe(1);
  });

  it('moves activeId to the next window', async () => {
    const manager = createTestManager();
    const first = manager.openWindow('plain');
    const second = manager.openWindow('plain');
    await manager.closeWindow(second.id);
    expect(stateOf(manager).activeId).toBe(first.id);
  });

  it('closes a window with closable: false from code', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { closable: false });
    await expect(manager.closeWindow(handle.id)).resolves.toBe(true);
  });
});

describe('close guards', () => {
  it('beforeClose returning false vetoes closing', async () => {
    const onClose = vi.fn();
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { beforeClose: () => false, onClose });

    await expect(manager.closeWindow(handle.id)).resolves.toBe(false);
    expect(manager.isOpen(handle.id)).toBe(true);
    expect(onClose).not.toHaveBeenCalled();
  });

  it('async beforeClose resolving true allows closing', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { beforeClose: async () => true });
    await expect(manager.closeWindow(handle.id)).resolves.toBe(true);
    expect(manager.isOpen(handle.id)).toBe(false);
  });

  it('async registered guard resolving false vetoes closing', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain');
    manager.registerCloseGuard(handle.id, async () => false);
    await expect(manager.closeWindow(handle.id)).resolves.toBe(false);
    expect(manager.isOpen(handle.id)).toBe(true);
  });

  it('the unregister function removes the guard', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain');
    const unregister = manager.registerCloseGuard(handle.id, () => false);

    await expect(manager.closeWindow(handle.id)).resolves.toBe(false);
    unregister();
    await expect(manager.closeWindow(handle.id)).resolves.toBe(true);
  });

  it('registering a guard on an unknown id is a no-op', () => {
    const manager = createTestManager();
    const unregister = manager.registerCloseGuard('nope', () => false);
    expect(() => unregister()).not.toThrow();
  });

  it('runs beforeClose first, then guards in order, and stops at the first false', async () => {
    const calls: string[] = [];
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, {
      beforeClose: () => {
        calls.push('beforeClose');
        return true;
      }
    });
    manager.registerCloseGuard(handle.id, async () => {
      calls.push('first');
      return true;
    });
    manager.registerCloseGuard(handle.id, () => {
      calls.push('second');
      return false;
    });
    manager.registerCloseGuard(handle.id, () => {
      calls.push('third');
      return true;
    });

    await expect(manager.closeWindow(handle.id)).resolves.toBe(false);
    expect(calls).toEqual(['beforeClose', 'first', 'second']);
  });

  it('force: true skips all guards', async () => {
    const beforeClose = vi.fn(() => false);
    const guard = vi.fn(() => false);
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { beforeClose });
    manager.registerCloseGuard(handle.id, guard);

    await expect(manager.closeWindow(handle.id, 'forced', { force: true })).resolves.toBe(true);
    expect(beforeClose).not.toHaveBeenCalled();
    expect(guard).not.toHaveBeenCalled();
    await expect(handle.result).resolves.toBe('forced');
  });

  it('only one of two concurrent closes succeeds while a guard is pending', async () => {
    const onClose = vi.fn();
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { beforeClose: async () => true, onClose });

    const results = await Promise.all([manager.closeWindow(handle.id, 'a'), manager.closeWindow(handle.id, 'b')]);
    expect(results.filter(Boolean)).toHaveLength(1);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('exit animation', () => {
  it('keeps the window as closing until the exit duration has passed', async () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    const manager = createTestManager({ layout: { animation: 'fade' } });
    const below = manager.openWindow('plain');
    const handle = manager.openWindow('plain', {}, { onClose });

    await expect(manager.closeWindow(handle.id, 'bye')).resolves.toBe(true);

    expect(manager.getWindow(handle.id)!.status).toBe('closing');
    expect(manager.isOpen(handle.id)).toBe(false);
    expect(openIds(manager)).toEqual([below.id]);
    expect(stateOf(manager).activeId).toBe(below.id);
    expect(manager.getHandle(handle.id)).toBeNull();
    // Result and onClose are resolved right away, not after the animation.
    expect(onClose).toHaveBeenCalledWith('bye');
    await expect(handle.result).resolves.toBe('bye');

    // fade exit = 120ms, removal is scheduled 50ms after that.
    vi.advanceTimersByTime(160);
    expect(manager.getWindow(handle.id)).toBeDefined();
    vi.advanceTimersByTime(20);
    expect(manager.getWindow(handle.id)).toBeUndefined();
    expect(stateOf(manager).order).toEqual([below.id]);
  });

  it('uses a custom animation duration', async () => {
    vi.useFakeTimers();
    const manager = createTestManager({ layout: { animation: { exit: 'zoom', duration: 500 } } });
    const handle = manager.openWindow('plain');
    await manager.closeWindow(handle.id);

    vi.advanceTimersByTime(540);
    expect(manager.getWindow(handle.id)?.status).toBe('closing');
    vi.advanceTimersByTime(20);
    expect(manager.getWindow(handle.id)).toBeUndefined();
  });

  it('per-window animation: none removes immediately even when the layout animates', async () => {
    const manager = createTestManager({ layout: { animation: 'fade' } });
    const handle = manager.openWindow('plain', {}, { animation: 'none' });
    await manager.closeWindow(handle.id);
    expect(manager.getWindow(handle.id)).toBeUndefined();
  });

  it('removes a minimized window immediately', async () => {
    const manager = createTestManager({ layout: { animation: 'fade' } });
    const handle = manager.openWindow('plain');
    manager.minimizeWindow(handle.id);
    await manager.closeWindow(handle.id);
    expect(manager.getWindow(handle.id)).toBeUndefined();
  });

  it('ignores view commands on a closing window', async () => {
    vi.useFakeTimers();
    const manager = createTestManager({ layout: { animation: 'fade' } });
    const handle = manager.openWindow('plain');
    await manager.closeWindow(handle.id);

    manager.maximizeWindow(handle.id);
    manager.setWindowProps(handle.id, { changed: true });
    manager.focusWindow(handle.id);
    const instance = manager.getWindow(handle.id)!;
    expect(instance.view).toBe('normal');
    expect(instance.props).toEqual({});
    expect(stateOf(manager).activeId).toBeNull();
  });
});

describe('closeAll', () => {
  it('closes windows from top to bottom', async () => {
    const closed: string[] = [];
    const manager = createTestManager();
    const ids = ['a', 'b', 'c'].map(
      (id) => manager.openWindow('plain', {}, { id, onClose: () => closed.push(id) }).id
    );
    manager.focusWindow('a');

    await manager.closeAll();
    expect(closed).toEqual(['a', 'c', 'b']);
    expect(ids.every((id) => manager.getWindow(id) === undefined)).toBe(true);
  });

  it('skips closable: false windows unless forced', async () => {
    const manager = createTestManager();
    const pinned = manager.openWindow('plain', {}, { closable: false });
    const normal = manager.openWindow('plain');

    await manager.closeAll();
    expect(manager.isOpen(pinned.id)).toBe(true);
    expect(manager.isOpen(normal.id)).toBe(false);

    await manager.closeAll({ force: true });
    expect(manager.isOpen(pinned.id)).toBe(false);
  });

  it('respects guards unless forced', async () => {
    const manager = createTestManager();
    const guarded = manager.openWindow('plain', {}, { beforeClose: () => false });
    const normal = manager.openWindow('plain');

    await manager.closeAll();
    expect(manager.isOpen(guarded.id)).toBe(true);
    expect(manager.isOpen(normal.id)).toBe(false);

    await manager.closeAll({ force: true });
    expect(manager.isOpen(guarded.id)).toBe(false);
  });

  it('resolves every result with undefined', async () => {
    const manager = createTestManager();
    const handles = [manager.openWindow('plain'), manager.openWindow('optional')];
    await manager.closeAll();
    await expect(Promise.all(handles.map((handle) => handle.result))).resolves.toEqual([undefined, undefined]);
  });
});

describe('getHandle', () => {
  it('returns null for unknown and closed windows', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain');
    expect(manager.getHandle('nope')).toBeNull();
    expect(manager.getHandle(handle.id)).not.toBeNull();
    await manager.closeWindow(handle.id);
    expect(manager.getHandle(handle.id)).toBeNull();
  });

  it('shares the result promise with the handle returned by openWindow', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain');
    expect(manager.getHandle(handle.id)!.result).toBe(handle.result);
  });

  it('delegates minimize, focus, maximize and restore to the manager', () => {
    const manager = createTestManager();
    const handle = manager.getHandle(manager.openWindow('plain').id)!;
    const other = manager.openWindow('plain');

    handle.minimize();
    expect(manager.getWindow(handle.id)!.view).toBe('minimized');
    expect(stateOf(manager).activeId).toBe(other.id);

    handle.focus();
    expect(manager.getWindow(handle.id)!.view).toBe('normal');
    expect(stateOf(manager).activeId).toBe(handle.id);

    handle.maximize();
    expect(manager.getWindow(handle.id)!.view).toBe('maximized');

    handle.restore();
    expect(manager.getWindow(handle.id)!.view).toBe('normal');
  });

  it('delegates update to the manager', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain', {}, { x: 10, y: 10, width: 300, height: 200 });
    handle.update({ title: 'Renamed', x: 100, width: 400 });
    const instance = manager.getWindow(handle.id)!;
    expect(instance.config.title).toBe('Renamed');
    expect(instance.rect).toEqual({ x: 100, y: 10, width: 400, height: 200 });
  });

  it('delegates close to the manager', async () => {
    const manager = createTestManager();
    const handle = manager.openWindow('plain');
    await expect(handle.close('done')).resolves.toBe(true);
    await expect(handle.result).resolves.toBe('done');
    await expect(handle.close('again')).resolves.toBe(false);
  });
});

describe('queries and props', () => {
  it('setWindowProps replaces the props', () => {
    const manager = createTestManager();
    const handle = manager.openWindow('greeting', { name: 'Ada' });
    manager.setWindowProps(handle.id, { name: 'Grace' });
    expect(manager.getWindow(handle.id)!.props).toEqual({ name: 'Grace' });
  });

  it('setWindowProps on an unknown id does nothing', () => {
    const manager = createTestManager();
    const before = stateOf(manager);
    manager.setWindowProps('nope', { a: 1 });
    expect(stateOf(manager)).toBe(before);
  });

  it('getEntry returns the registry entry or undefined', () => {
    const manager = createTestManager();
    expect(manager.getEntry('optional')?.component).toBe(Optional);
    expect(manager.getEntry('limited')?.maxInstances).toBe(2);
    expect(manager.getEntry('missing')).toBeUndefined();
  });

  it('isOpen and getWindow reflect the window lifecycle', async () => {
    const manager = createTestManager();
    expect(manager.isOpen('nope')).toBe(false);
    expect(manager.getWindow('nope')).toBeUndefined();

    const handle = manager.openWindow('plain');
    expect(manager.isOpen(handle.id)).toBe(true);
    expect(manager.getWindow(handle.id)?.id).toBe(handle.id);

    await manager.closeWindow(handle.id);
    expect(manager.isOpen(handle.id)).toBe(false);
  });
});

describe('layout', () => {
  it('fills missing layout fields from WEB_WINDOW_DEFAULT_LAYOUT', () => {
    const manager = createWebWindows({ registry: { plain: { component: Plain, title: 'Plain' } } });
    expect(manager.layout).toEqual(WEB_WINDOW_DEFAULT_LAYOUT);
  });

  it('overrides only the given layout fields', () => {
    const manager = createWebWindows({
      registry: { plain: { component: Plain, title: 'Plain' } },
      layout: { zIndex: 100, gap: 16 }
    });
    expect(manager.layout).toEqual({ ...WEB_WINDOW_DEFAULT_LAYOUT, zIndex: 100, gap: 16 });
  });

  it('uses the layout gap when clamping the initial rect', () => {
    const manager = createWebWindows({
      registry: { plain: { component: Plain, title: 'Plain' } },
      layout: { gap: 20, animation: false }
    });
    const handle = manager.openWindow('plain', {}, { x: -50, y: -50, width: 200, height: 200 });
    expect(manager.getWindow(handle.id)!.rect).toMatchObject({ x: 20, y: 20 });
  });

  it('uses the layout animation as the window default', () => {
    const manager = createWebWindows({
      registry: { plain: { component: Plain, title: 'Plain' } },
      layout: { animation: 'fade' }
    });
    const instance = manager.getWindow(manager.openWindow('plain').id)!;
    expect(instance.config.animation).toEqual({ enter: 'fade', exit: 'fade' });
  });
});
