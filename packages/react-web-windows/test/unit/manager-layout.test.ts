import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createWebWindows,
  defineWebWindowRegistry,
  type WebWindowLayout,
  type WebWindowLayoutSnapshot,
  type WebWindowManagerConfig,
  type WebWindowPlacement
} from '../../src';
import { createTestManager } from '../support/fixtures';

const Body = () => null;
const Greeting = (_props: { name: string }) => null;

const layoutRegistry = defineWebWindowRegistry({
  plain: { component: Body, title: 'Plain' },
  greeting: { component: Greeting, title: 'Greeting' },
  top: { component: Body, title: 'Always on top', defaults: { alwaysOnTop: true } },
  modal: { component: Body, title: 'Modal', defaults: { modal: true } },
  anchored: { component: Body, title: 'Anchored', defaults: { anchor: 'top-right', width: 300, height: 200 } }
});

type LayoutRegistry = typeof layoutRegistry;

const BOUNDS = { width: 1000, height: 800 };
const GAP = 8;
const DEFAULT_SIZE = { width: 640, height: 440 };

/** Manager with animations off and deterministic host bounds. */
const setup = (config: Partial<WebWindowManagerConfig<LayoutRegistry>> = {}) => {
  const manager = createWebWindows({
    registry: layoutRegistry,
    ...config,
    layout: { animation: { enter: 'none', exit: 'none' }, ...config.layout }
  });
  manager.setBounds(BOUNDS);
  return manager;
};

type Manager = ReturnType<typeof setup>;

const getOrder = (manager: Manager) => manager.store.getState().order;
const getActiveId = (manager: Manager) => manager.store.getState().activeId;
const getRect = (manager: Manager, id: string) => manager.getWindow(id)!.rect;

afterEach(() => {
  vi.restoreAllMocks();
});

describe('stacking and focus', () => {
  it('keeps layers sorted: normal < alwaysOnTop < modal', () => {
    const manager = setup();
    const modal = manager.openWindow('modal', {}, { id: 'modal' });
    const top = manager.openWindow('top', {}, { id: 'top' });
    const first = manager.openWindow('plain', {}, { id: 'first' });
    const second = manager.openWindow('plain', {}, { id: 'second' });

    expect(getOrder(manager)).toEqual([first.id, second.id, top.id, modal.id]);
    expect(manager.getWindow('top')!.config.layer).toBe('top');
    expect(manager.getWindow('modal')!.config.layer).toBe('modal');
    expect(manager.getWindow('first')!.config.layer).toBe('normal');
  });

  it('activeId is the topmost interactive window', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    expect(getActiveId(manager)).toBe('a');

    manager.openWindow('top', {}, { id: 'top' });
    manager.openWindow('plain', {}, { id: 'b' });
    // A newer normal window still sits below the always-on-top one.
    expect(getActiveId(manager)).toBe('top');
  });

  it('focusWindow brings a window to the top of its own layer only', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    manager.openWindow('top', {}, { id: 'top' });
    manager.openWindow('modal', {}, { id: 'modal' });

    manager.focusWindow('a');
    expect(getOrder(manager)).toEqual(['b', 'a', 'top', 'modal']);
    expect(getActiveId(manager)).toBe('modal');

    manager.focusWindow('top');
    expect(getOrder(manager)).toEqual(['b', 'a', 'top', 'modal']);
  });

  it('several windows of the same upper layer keep their relative order and reorder on focus', () => {
    const manager = setup();
    manager.openWindow('top', {}, { id: 't1' });
    manager.openWindow('top', {}, { id: 't2' });
    manager.openWindow('plain', {}, { id: 'p' });
    expect(getOrder(manager)).toEqual(['p', 't1', 't2']);

    manager.focusWindow('t1');
    expect(getOrder(manager)).toEqual(['p', 't2', 't1']);
    expect(getActiveId(manager)).toBe('t1');
  });

  it('focusing the active topmost window is a no-op (same state object)', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    const listener = vi.fn();
    manager.store.subscribe(listener);
    const before = manager.store.getState();

    manager.focusWindow('a');

    expect(manager.store.getState()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
  });

  it('focusing an unknown id is a no-op', () => {
    const manager = setup();
    manager.openWindow('plain');
    const before = manager.store.getState();
    manager.focusWindow('missing');
    expect(manager.store.getState()).toBe(before);
  });

  it('focusing a minimized window restores its previous view and brings it to the top', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    manager.maximizeWindow('a');
    manager.minimizeWindow('a');
    expect(getActiveId(manager)).toBe('b');

    manager.focusWindow('a');

    expect(manager.getWindow('a')!.view).toBe('maximized');
    expect(getOrder(manager)).toEqual(['b', 'a']);
    expect(getActiveId(manager)).toBe('a');
  });

  it('the topmost minimized window is restored when focused', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.minimizeWindow('a');
    expect(getActiveId(manager)).toBeNull();

    manager.focusWindow('a');
    expect(manager.getWindow('a')!.view).toBe('normal');
    expect(getActiveId(manager)).toBe('a');
  });

  it('closing the active window activates the next interactive one', async () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    manager.openWindow('plain', {}, { id: 'c' });
    manager.minimizeWindow('b');

    await manager.closeWindow('c');

    expect(getOrder(manager)).toEqual(['a', 'b']);
    expect(getActiveId(manager)).toBe('a');
  });

  it('focus and view commands ignore a window that is animating out', async () => {
    const manager = createWebWindows({ registry: layoutRegistry, layout: { animation: 'fade' } });
    manager.setBounds(BOUNDS);
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    await manager.closeWindow('a');
    expect(manager.getWindow('a')!.status).toBe('closing');

    const before = manager.store.getState();
    manager.focusWindow('a');
    manager.minimizeWindow('a');
    manager.updateWindow('a', { title: 'changed' });
    expect(manager.store.getState()).toBe(before);
  });
});

describe('views', () => {
  it('minimize stores the view to restore', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.minimizeWindow('a');
    expect(manager.getWindow('a')).toMatchObject({ view: 'minimized', restoreView: 'normal' });

    manager.focusWindow('a');
    manager.maximizeWindow('a');
    manager.minimizeWindow('a');
    expect(manager.getWindow('a')).toMatchObject({ view: 'minimized', restoreView: 'maximized' });
  });

  it('minimizing twice is a no-op', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.minimizeWindow('a');
    const before = manager.store.getState();
    manager.minimizeWindow('a');
    expect(manager.store.getState()).toBe(before);
  });

  it('activeId moves to the next window when the active one is minimized', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    manager.minimizeWindow('b');
    expect(getActiveId(manager)).toBe('a');
    manager.minimizeWindow('a');
    expect(getActiveId(manager)).toBeNull();
  });

  it('maximize sets the view, focuses the window and keeps the normal rect', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    const rect = getRect(manager, 'a');

    manager.maximizeWindow('a');

    expect(manager.getWindow('a')).toMatchObject({ view: 'maximized', restoreView: 'maximized' });
    expect(getRect(manager, 'a')).toBe(rect);
    expect(getOrder(manager)).toEqual(['b', 'a']);
    expect(getActiveId(manager)).toBe('a');
  });

  it('restore turns a maximized window back to normal', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.maximizeWindow('a');
    manager.restoreWindow('a');
    expect(manager.getWindow('a')).toMatchObject({ view: 'normal', restoreView: 'normal' });
  });

  it('restore of a minimized window returns to its previous view', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.maximizeWindow('a');
    manager.minimizeWindow('a');
    manager.restoreWindow('a');
    expect(manager.getWindow('a')!.view).toBe('maximized');
  });

  it('toggleMaximize switches between maximized and normal', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.toggleMaximize('a');
    expect(manager.getWindow('a')!.view).toBe('maximized');
    manager.toggleMaximize('a');
    expect(manager.getWindow('a')!.view).toBe('normal');
  });

  it('view commands on unknown ids do nothing', () => {
    const manager = setup();
    const before = manager.store.getState();
    manager.maximizeWindow('missing');
    manager.restoreWindow('missing');
    manager.toggleMaximize('missing');
    manager.minimizeWindow('missing');
    expect(manager.store.getState()).toBe(before);
  });

  it('opening with view "maximized" sets both view and restoreView', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', view: 'maximized' });
    expect(manager.getWindow('a')).toMatchObject({ view: 'maximized', restoreView: 'maximized' });
  });
});

describe('updateWindow', () => {
  it('patches title, icon, className, chrome, closable and showInDock', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.updateWindow('a', {
      title: 'Renamed',
      icon: 'icon',
      className: 'custom',
      chrome: 'none',
      closable: false,
      showInDock: false
    });
    expect(manager.getWindow('a')!.config).toMatchObject({
      title: 'Renamed',
      icon: 'icon',
      className: 'custom',
      chrome: 'none',
      closable: false,
      showInDock: false
    });
  });

  it('resolves opacity patches', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });

    manager.updateWindow('a', { opacity: 0.5 });
    expect(manager.getWindow('a')!.config.opacity).toEqual({ active: 0.5, inactive: 0.5, dragging: 0.5 });

    manager.updateWindow('a', { opacity: { active: 0.9 } });
    expect(manager.getWindow('a')!.config.opacity).toEqual({ active: 0.9, inactive: 0.9, dragging: 0.9 });

    manager.updateWindow('a', { opacity: { inactive: 0.4, dragging: 0.7 } });
    expect(manager.getWindow('a')!.config.opacity).toEqual({ active: 1, inactive: 0.4, dragging: 0.7 });
  });

  it('resolves aspectRatio patches', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });

    manager.updateWindow('a', { aspectRatio: 1.5 });
    expect(manager.getWindow('a')!.config.aspectRatio).toBe(1.5);
    manager.updateWindow('a', { aspectRatio: true });
    expect(manager.getWindow('a')!.config.aspectRatio).toBe(true);
    manager.updateWindow('a', { aspectRatio: false });
    expect(manager.getWindow('a')!.config.aspectRatio).toBeNull();
    manager.updateWindow('a', { aspectRatio: 0 });
    expect(manager.getWindow('a')!.config.aspectRatio).toBeNull();
  });

  it('moving an anchored window releases the anchor', () => {
    const manager = setup();
    manager.openWindow('anchored', {}, { id: 'a' });
    expect(manager.getWindow('a')!.config.anchor).toBe('top-right');

    manager.updateWindow('a', { x: 100, y: 120 });

    expect(manager.getWindow('a')!.config.anchor).toBeNull();
    expect(getRect(manager, 'a')).toEqual({ x: 100, y: 120, width: 300, height: 200 });
  });

  it('resizing an anchored window keeps the anchor and re-positions it', () => {
    const manager = setup();
    manager.openWindow('anchored', {}, { id: 'a' });
    expect(getRect(manager, 'a')).toEqual({ x: BOUNDS.width - 300 - GAP, y: GAP, width: 300, height: 200 });

    manager.updateWindow('a', { width: 400 });

    expect(manager.getWindow('a')!.config.anchor).toBe('top-right');
    expect(getRect(manager, 'a')).toEqual({ x: BOUNDS.width - 400 - GAP, y: GAP, width: 400, height: 200 });
  });

  it('an explicit anchor patch positions the window at the anchor', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.updateWindow('a', { anchor: 'bottom-left' });

    expect(manager.getWindow('a')!.config.anchor).toBe('bottom-left');
    expect(getRect(manager, 'a')).toEqual({
      x: GAP,
      y: BOUNDS.height - DEFAULT_SIZE.height - GAP,
      ...DEFAULT_SIZE
    });
  });

  it('an explicit anchor wins over x/y in the same patch', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.updateWindow('a', { x: 10, y: 10, anchor: 'center' });

    expect(manager.getWindow('a')!.config.anchor).toBe('center');
    expect(getRect(manager, 'a')).toMatchObject({ x: 180, y: 180 });
  });

  it('anchor: null releases the anchor without moving the window', () => {
    const manager = setup();
    manager.openWindow('anchored', {}, { id: 'a' });
    const rect = getRect(manager, 'a');
    manager.updateWindow('a', { anchor: null });

    expect(manager.getWindow('a')!.config.anchor).toBeNull();
    expect(getRect(manager, 'a')).toBe(rect);
  });

  it('clamps the rect into the bounds and the size limits', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', minWidth: 200, maxHeight: 300 });

    manager.updateWindow('a', { x: 5000, y: -50, width: 10, height: 900 });

    expect(getRect(manager, 'a')).toEqual({ x: BOUNDS.width - 200 - GAP, y: GAP, width: 200, height: 300 });
  });

  it('a size larger than the host area is limited to the available area', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.updateWindow('a', { width: 5000, height: 5000 });
    expect(getRect(manager, 'a')).toEqual({
      x: GAP,
      y: GAP,
      width: BOUNDS.width - GAP * 2,
      height: BOUNDS.height - GAP * 2
    });
  });

  it('no-op patches keep the same state reference and do not notify subscribers', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', title: 'Same' });
    const { x, y } = getRect(manager, 'a');
    const listener = vi.fn();
    manager.store.subscribe(listener);
    const before = manager.store.getState();

    manager.updateWindow('a', { title: 'Same' });
    manager.updateWindow('a', { x, y });
    manager.updateWindow('a', {});
    manager.updateWindow('missing', { title: 'x' });

    expect(manager.store.getState()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
  });

  it('a drag only replaces rect and keeps the config reference', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    const { config } = manager.getWindow('a')!;

    manager.updateWindow('a', { x: 20, y: 30 });

    expect(manager.getWindow('a')!.config).toBe(config);
    expect(getRect(manager, 'a')).toMatchObject({ x: 20, y: 30 });
  });

  it('a config-only patch keeps the rect reference', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    const { rect } = manager.getWindow('a')!;

    manager.updateWindow('a', { title: 'New' });

    expect(manager.getWindow('a')!.rect).toBe(rect);
  });

  it('updating one window keeps the other windows untouched', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    const other = manager.getWindow('a');

    manager.updateWindow('b', { title: 'New' });

    expect(manager.getWindow('a')).toBe(other);
  });

  it('works through the window handle', () => {
    const manager = setup();
    const handle = manager.openWindow('plain', {}, { id: 'a' });
    handle.update({ title: 'Via handle', x: 50, y: 60 });
    expect(manager.getWindow('a')!.config.title).toBe('Via handle');
    expect(getRect(manager, 'a')).toMatchObject({ x: 50, y: 60 });
  });

  it('setWindowProps replaces props; same props reference is a no-op', () => {
    const manager = setup();
    manager.openWindow('greeting', { name: 'Ada' }, { id: 'g' });
    const props = { name: 'Grace' };
    manager.setWindowProps('g', props);
    expect(manager.getWindow('g')!.props).toBe(props);

    const before = manager.store.getState();
    manager.setWindowProps('g', props);
    expect(manager.store.getState()).toBe(before);
  });
});

describe('setBounds', () => {
  it('is a no-op for the same bounds', () => {
    const manager = setup();
    manager.openWindow('plain');
    const before = manager.store.getState();
    manager.setBounds({ ...BOUNDS });
    expect(manager.store.getState()).toBe(before);
  });

  it('updates bounds without touching windows that still fit', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'small', x: 10, y: 10, width: 300, height: 200 });
    const windowsBefore = manager.store.getState().windows;
    const instance = manager.getWindow('small');

    manager.setBounds({ width: 900, height: 700 });

    expect(manager.store.getState().bounds).toEqual({ width: 900, height: 700 });
    expect(manager.store.getState().windows).toBe(windowsBefore);
    expect(manager.getWindow('small')).toBe(instance);
  });

  it('clamps windows that end up outside and keeps untouched ones by reference', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'outside', x: 300, y: 300 });
    manager.openWindow('plain', {}, { id: 'inside', x: 10, y: 10, width: 300, height: 200 });
    const inside = manager.getWindow('inside');

    manager.setBounds({ width: 700, height: 500 });

    expect(getRect(manager, 'outside')).toEqual({ x: 52, y: 52, ...DEFAULT_SIZE });
    expect(manager.getWindow('inside')).toBe(inside);
  });

  it('shrinks windows that are larger than the new bounds', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', x: 8, y: 8 });
    manager.setBounds({ width: 500, height: 400 });
    expect(getRect(manager, 'a')).toEqual({ x: GAP, y: GAP, width: 500 - GAP * 2, height: 400 - GAP * 2 });
  });

  it('re-anchors anchored windows', () => {
    const manager = setup();
    manager.openWindow('anchored', {}, { id: 'a' });
    manager.setBounds({ width: 1200, height: 900 });
    expect(getRect(manager, 'a')).toEqual({ x: 1200 - 300 - GAP, y: GAP, width: 300, height: 200 });
  });

  it('keeps the view of maximized and minimized windows while clamping their normal rect', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'max', x: 300, y: 300 });
    manager.openWindow('plain', {}, { id: 'min', x: 300, y: 300 });
    manager.maximizeWindow('max');
    manager.minimizeWindow('min');

    manager.setBounds({ width: 700, height: 500 });

    expect(manager.getWindow('max')).toMatchObject({ view: 'maximized', rect: { x: 52, y: 52 } });
    expect(manager.getWindow('min')).toMatchObject({ view: 'minimized', rect: { x: 52, y: 52 } });
  });

  it('new windows are placed inside the current bounds', () => {
    const manager = setup();
    manager.setBounds({ width: 400, height: 300 });
    manager.openWindow('plain', {}, { id: 'a' });
    expect(getRect(manager, 'a')).toEqual({ x: GAP, y: GAP, width: 400 - GAP * 2, height: 300 - GAP * 2 });
  });
});

describe('arrange', () => {
  const openMixed = () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', x: 100, y: 100 });
    manager.openWindow('plain', {}, { id: 'b', x: 150, y: 150 });
    manager.openWindow('plain', {}, { id: 'min' });
    manager.openWindow('anchored', {}, { id: 'anchored' });
    manager.openWindow('plain', {}, { id: 'max' });
    manager.minimizeWindow('min');
    manager.maximizeWindow('max');
    return manager;
  };

  it('tile: visible non-anchored windows fill a grid and become normal', () => {
    const manager = openMixed();
    const minimized = manager.getWindow('min');
    const anchored = manager.getWindow('anchored');

    manager.arrange('tile');

    // 3 windows -> 2 columns x 2 rows, cell = (1000 - 3 * 8) / 2 x (800 - 3 * 8) / 2
    expect(getRect(manager, 'a')).toEqual({ x: 8, y: 8, width: 488, height: 388 });
    expect(getRect(manager, 'b')).toEqual({ x: 504, y: 8, width: 488, height: 388 });
    expect(getRect(manager, 'max')).toEqual({ x: 8, y: 404, width: 488, height: 388 });
    expect(manager.getWindow('max')).toMatchObject({ view: 'normal', restoreView: 'normal' });
    expect(manager.getWindow('min')).toBe(minimized);
    expect(manager.getWindow('anchored')).toBe(anchored);
  });

  it('cascade: visible non-anchored windows step diagonally and keep their size', () => {
    const manager = openMixed();
    const minimized = manager.getWindow('min');
    const anchored = manager.getWindow('anchored');

    manager.arrange('cascade');

    expect(getRect(manager, 'a')).toEqual({ x: 8, y: 8, ...DEFAULT_SIZE });
    expect(getRect(manager, 'b')).toEqual({ x: 40, y: 40, ...DEFAULT_SIZE });
    expect(getRect(manager, 'max')).toEqual({ x: 72, y: 72, ...DEFAULT_SIZE });
    expect(manager.getWindow('max')!.view).toBe('normal');
    expect(manager.getWindow('min')).toBe(minimized);
    expect(manager.getWindow('anchored')).toBe(anchored);
  });

  it('tile respects maxWidth/maxHeight of a window', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', maxWidth: 300, maxHeight: 200 });
    manager.arrange('tile');
    expect(getRect(manager, 'a')).toEqual({ x: 8, y: 8, width: 300, height: 200 });
  });
});

describe('placement', () => {
  it('cascade (default) starts up-left of the center and steps for each window', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    // center (180, 180) minus 2 * cascadeOffset (32)
    expect(getRect(manager, 'a')).toEqual({ x: 116, y: 116, ...DEFAULT_SIZE });
    expect(getRect(manager, 'b')).toEqual({ x: 148, y: 148, ...DEFAULT_SIZE });
  });

  it('cascade reuses a slot freed by a closed window', async () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    await manager.closeWindow('a');
    manager.openWindow('plain', {}, { id: 'c' });
    expect(getRect(manager, 'c')).toMatchObject({ x: 116, y: 116 });
  });

  it('center places every window in the middle', () => {
    const manager = setup({ layout: { placement: 'center' } });
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    expect(getRect(manager, 'a')).toEqual({ x: 180, y: 180, ...DEFAULT_SIZE });
    expect(getRect(manager, 'b')).toEqual({ x: 180, y: 180, ...DEFAULT_SIZE });
  });

  it('smart avoids overlapping existing windows when there is room', () => {
    const manager = setup({ layout: { placement: 'smart' } });
    const size = { width: 200, height: 100 };
    manager.openWindow('plain', {}, { id: 'a', ...size });
    manager.openWindow('plain', {}, { id: 'b', ...size });

    const a = getRect(manager, 'a');
    const b = getRect(manager, 'b');
    const overlaps = a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    expect(overlaps).toBe(false);
  });

  it('a custom placement receives the placement context and its result is clamped', () => {
    const placement = vi.fn<WebWindowPlacement>(() => ({ x: -100, y: 5000 }));
    const manager = setup({ layout: { placement } });
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'hidden' });
    manager.minimizeWindow('hidden');
    const visible = manager.getWindow('a');

    manager.openWindow('plain', {}, { id: 'b', width: 300, height: 200 });

    expect(placement).toHaveBeenLastCalledWith({
      size: { width: 300, height: 200 },
      bounds: BOUNDS,
      gap: GAP,
      cascadeOffset: 32,
      windows: [visible],
      direction: 'ltr'
    });
    expect(getRect(manager, 'b')).toEqual({ x: GAP, y: BOUNDS.height - 200 - GAP, width: 300, height: 200 });
  });

  it('uses layout gap and cascadeOffset from the manager config', () => {
    const layout: Partial<WebWindowLayout> = { placement: 'cascade', gap: 20, cascadeOffset: 10 };
    const manager = setup({ layout });
    manager.openWindow('plain', {}, { id: 'a' });
    expect(getRect(manager, 'a')).toMatchObject({ x: 160, y: 160 });
    expect(manager.layout).toMatchObject(layout);
  });

  it('a per-call placement overrides the layout placement', () => {
    const custom = vi.fn<WebWindowPlacement>(() => ({ x: 42, y: 24 }));
    const manager = setup({ layout: { placement: custom } });
    manager.openWindow('plain', {}, { id: 'a', placement: 'center' });
    expect(custom).not.toHaveBeenCalled();
    expect(getRect(manager, 'a')).toMatchObject({ x: 180, y: 180 });

    manager.openWindow('plain', {}, { id: 'b', placement: (context) => ({ x: context.gap * 3, y: 70 }) });
    expect(getRect(manager, 'b')).toMatchObject({ x: 24, y: 70 });
  });

  it('explicit x and y skip the placement strategy; a single coordinate overrides one axis', () => {
    const placement = vi.fn<WebWindowPlacement>(() => ({ x: 200, y: 210 }));
    const manager = setup({ layout: { placement } });

    manager.openWindow('plain', {}, { id: 'both', x: 30, y: 40 });
    expect(placement).not.toHaveBeenCalled();
    expect(getRect(manager, 'both')).toMatchObject({ x: 30, y: 40 });

    manager.openWindow('plain', {}, { id: 'onlyX', x: 30 });
    expect(placement).toHaveBeenCalledTimes(1);
    expect(getRect(manager, 'onlyX')).toMatchObject({ x: 30, y: 210 });
  });

  it('an anchor overrides placement and explicit coordinates', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', anchor: 'bottom-right', x: 10, y: 10, width: 200, height: 100 });
    expect(getRect(manager, 'a')).toEqual({
      x: BOUNDS.width - 200 - GAP,
      y: BOUNDS.height - 100 - GAP,
      width: 200,
      height: 100
    });
    expect(manager.getWindow('a')!.config.draggable).toBe(false);
  });
});

describe('layout snapshots', () => {
  it('has version 1, bounds, activeId and windows bottom to top', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', x: 10, y: 20 });
    manager.openWindow('greeting', { name: 'Ada' }, { id: 'g' });
    manager.maximizeWindow('a');

    const snapshot = manager.getLayoutSnapshot();

    expect(snapshot.version).toBe(1);
    expect(snapshot.bounds).toEqual(BOUNDS);
    expect(snapshot.activeId).toBe('a');
    expect(snapshot.windows.map((window) => window.id)).toEqual(['g', 'a']);
    expect(snapshot.windows[0]).toEqual({
      id: 'g',
      key: 'greeting',
      props: { name: 'Ada' },
      rect: getRect(manager, 'g'),
      view: 'normal',
      restoreView: 'normal',
      // Registry titles are left out so a restored window shows the title of the current language.
      options: {}
    });
    expect(snapshot.windows[1]).toMatchObject({
      key: 'plain',
      rect: { x: 10, y: 20, ...DEFAULT_SIZE },
      view: 'maximized',
      restoreView: 'maximized'
    });
    expect(JSON.parse(JSON.stringify(snapshot))).toEqual(snapshot);
  });

  it('keeps only serializable call options', () => {
    const manager = setup();
    manager.openWindow(
      'plain',
      {},
      {
        id: 'a',
        title: 'Custom title',
        className: 'custom',
        alwaysOnTop: true,
        minWidth: 250,
        opacity: { inactive: 0.8 },
        animation: 'none',
        closable: false,
        chrome: () => null,
        icon: 'icon',
        placement: () => ({ x: 0, y: 0 }),
        beforeClose: () => true,
        onClose: () => {}
      }
    );
    manager.openWindow('plain', {}, { id: 'b', chrome: 'none' });

    const { windows } = manager.getLayoutSnapshot();
    const first = windows.find((window) => window.id === 'a')!;
    const second = windows.find((window) => window.id === 'b')!;

    expect(first.options).toEqual({
      title: 'Custom title',
      className: 'custom',
      alwaysOnTop: true,
      minWidth: 250,
      opacity: { inactive: 0.8 },
      animation: 'none',
      closable: false
    });
    expect(second.options).toEqual({ chrome: 'none' });
  });

  it('drops non-serializable props with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const manager = setup();
    manager.openByKey('plain', { label: 'kept', onPick: () => {}, tag: Symbol('x') }, { id: 'a' });

    const [window] = manager.getLayoutSnapshot().windows;

    expect(window.props).toEqual({ label: 'kept' });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('onPick');
    expect(warn.mock.calls[0][0]).toContain('tag');
  });

  it('does not warn for serializable props', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const manager = setup();
    manager.openByKey('plain', { nested: { list: [1, 2] } }, { id: 'a' });
    expect(manager.getLayoutSnapshot().windows[0].props).toEqual({ nested: { list: [1, 2] } });
    expect(warn).not.toHaveBeenCalled();
  });

  it('reflects the current anchor (a drag releases it)', () => {
    const manager = setup();
    manager.openWindow('anchored', {}, { id: 'kept' });
    manager.openWindow('anchored', {}, { id: 'dragged' });
    manager.updateWindow('dragged', { x: 50, y: 60 });

    const [kept, dragged] = manager.getLayoutSnapshot().windows;

    expect(kept.options.anchor).toBe('top-right');
    expect(dragged.options.anchor).toBeUndefined();
    expect(dragged.rect).toMatchObject({ x: 50, y: 60 });
  });

  it('reflects a string title changed at runtime', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a', title: 'Old' });
    manager.updateWindow('a', { title: 'New' });
    expect(manager.getLayoutSnapshot().windows[0].options.title).toBe('New');
  });

  it('excludes windows that are animating out', async () => {
    const manager = createWebWindows({ registry: layoutRegistry, layout: { animation: 'fade' } });
    manager.setBounds(BOUNDS);
    manager.openWindow('plain', {}, { id: 'a' });
    manager.openWindow('plain', {}, { id: 'b' });
    await manager.closeWindow('b');
    expect(manager.getLayoutSnapshot().windows.map((window) => window.id)).toEqual(['a']);
  });

  it('restoreLayout round-trips ids, rects, views and the active window', () => {
    const source = setup();
    source.openWindow('plain', {}, { id: 'min', x: 20, y: 30, width: 400, height: 300 });
    source.openWindow('greeting', { name: 'Ada' }, { id: 'max' });
    source.openWindow('anchored', {}, { id: 'anchored' });
    source.openWindow('plain', {}, { id: 'normal', x: 300, y: 200 });
    source.maximizeWindow('max');
    source.minimizeWindow('min');
    source.focusWindow('normal');
    const snapshot = JSON.parse(JSON.stringify(source.getLayoutSnapshot())) as WebWindowLayoutSnapshot;

    const target = setup();
    target.restoreLayout(snapshot);

    expect(getOrder(target)).toEqual(getOrder(source));
    expect(getActiveId(target)).toBe('normal');
    for (const id of ['min', 'max', 'anchored', 'normal']) {
      expect(target.getWindow(id)).toMatchObject({
        key: source.getWindow(id)!.key,
        rect: source.getWindow(id)!.rect,
        view: source.getWindow(id)!.view,
        restoreView: source.getWindow(id)!.restoreView,
        props: source.getWindow(id)!.props
      });
    }
    expect(target.getWindow('min')!.view).toBe('minimized');
    expect(target.getWindow('anchored')!.config.anchor).toBe('top-right');
    expect(target.getLayoutSnapshot()).toEqual(snapshot);
  });

  it('restored minimized windows return to their saved restoreView', () => {
    const source = setup();
    source.openWindow('plain', {}, { id: 'a' });
    source.openWindow('plain', {}, { id: 'b' });
    source.maximizeWindow('a');
    source.minimizeWindow('a');

    const target = setup();
    target.restoreLayout(source.getLayoutSnapshot());
    expect(target.getWindow('a')).toMatchObject({ view: 'minimized', restoreView: 'maximized' });

    target.focusWindow('a');
    expect(target.getWindow('a')!.view).toBe('maximized');
  });

  it('restoreLayout skips ids that are already open', () => {
    const source = setup();
    source.openWindow('plain', {}, { id: 'a', x: 300, y: 300 });
    source.openWindow('plain', {}, { id: 'b' });
    const snapshot = source.getLayoutSnapshot();

    const target = setup();
    target.openWindow('plain', {}, { id: 'a', x: 10, y: 10 });
    target.restoreLayout(snapshot);

    expect(getRect(target, 'a')).toMatchObject({ x: 10, y: 10 });
    expect(target.isOpen('b')).toBe(true);
  });

  it('restoreLayout skips unknown keys with a warning and restores the rest', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const source = setup();
    source.openWindow('plain', {}, { id: 'a' });
    const snapshot = source.getLayoutSnapshot();
    snapshot.windows.unshift({ ...snapshot.windows[0], id: 'ghost', key: 'removed-key' });

    const target = setup();
    target.restoreLayout(snapshot);

    expect(target.getWindow('ghost')).toBeUndefined();
    expect(target.isOpen('a')).toBe(true);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('removed-key');
  });

  it('restoreLayout ignores an unsupported version with a warning', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const manager = setup();
    const before = manager.store.getState();

    manager.restoreLayout({ version: 2, bounds: BOUNDS, activeId: null, windows: [] } as unknown as WebWindowLayoutSnapshot);
    manager.restoreLayout({ version: 1 } as unknown as WebWindowLayoutSnapshot);

    expect(manager.store.getState()).toBe(before);
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('restoreLayout does not focus an activeId that was not restored', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    manager.restoreLayout({ version: 1, bounds: BOUNDS, activeId: 'missing', windows: [] });
    expect(getActiveId(manager)).toBe('a');
  });
});

describe('getSearchableEntries', () => {
  it('excludes entries with searchable: false and carries the search fields', () => {
    const manager = createTestManager();
    const entries = manager.getSearchableEntries();

    expect(entries.map((entry) => entry.key)).toEqual(['plain', 'greeting', 'optional', 'limited', 'dialog']);
    expect(entries[0]).toEqual({
      key: 'plain',
      title: 'Plain',
      description: 'A plain window',
      keywords: ['simple'],
      category: 'Basics',
      icon: undefined
    });
    expect(entries.find((entry) => entry.key === 'optional')!.keywords).toEqual([]);
    expect(entries.find((entry) => entry.key === 'greeting')!.icon).toBeTypeOf('function');
  });

  it('caches the result', () => {
    const manager = createTestManager();
    expect(manager.getSearchableEntries()).toBe(manager.getSearchableEntries());
  });
});

describe('store subscription', () => {
  it('notifies direct subscribers about changes until unsubscribed', () => {
    const manager = setup();
    const listener = vi.fn();
    const unsubscribe = manager.store.subscribe(listener);

    const handle = manager.openWindow('plain');
    expect(listener).toHaveBeenCalledTimes(1);
    const [state, previous] = listener.mock.calls[0];
    expect(state.windows[handle.id]).toBeDefined();
    expect(previous.windows[handle.id]).toBeUndefined();

    manager.minimizeWindow(handle.id);
    expect(listener).toHaveBeenCalledTimes(2);
    expect(listener.mock.calls[1][0].activeId).toBeNull();

    unsubscribe();
    manager.focusWindow(handle.id);
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('starts with fallback bounds before a host reports its size', () => {
    const manager = createTestManager();
    expect(manager.store.getState()).toMatchObject({
      windows: {},
      order: [],
      activeId: null,
      bounds: { width: 1280, height: 800 }
    });
  });
});
