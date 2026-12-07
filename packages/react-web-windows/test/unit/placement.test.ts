import { describe, expect, it } from 'vitest';
import { WEB_WINDOW_DEFAULT_LAYOUT } from '../../src/defaults';
import { resolveConfig } from '../../src/manager/resolve-config';
import {
  arrangeWindows,
  cascadePlacement,
  centerPlacement,
  clampPosition,
  clampRect,
  clampSize,
  getWebWindowAnchorPosition,
  resolvePlacement,
  smartPlacement,
  webWindowPlacements
} from '../../src/placement';
import type {
  WebWindowAnchor,
  WebWindowInstance,
  WebWindowLayout,
  WebWindowOptions,
  WebWindowPlacementContext,
  WebWindowPoint,
  WebWindowRect
} from '../../src/types';

const NO_LIMITS = { minWidth: 0, minHeight: 0 };

const createInstance = (id: string, rect: WebWindowRect, options: WebWindowOptions = {}): WebWindowInstance => ({
  id,
  key: 'test',
  props: {},
  config: resolveConfig(options, { component: () => null, title: id }, WEB_WINDOW_DEFAULT_LAYOUT),
  rect,
  view: 'normal',
  restoreView: 'normal',
  status: 'open'
});

const createContext = (overrides: Partial<WebWindowPlacementContext> = {}): WebWindowPlacementContext => ({
  size: { width: 200, height: 100 },
  bounds: { width: 800, height: 600 },
  gap: 8,
  cascadeOffset: 32,
  windows: [],
  ...overrides
});

const getOverlapArea = (a: WebWindowRect, b: WebWindowRect) => {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0 && height > 0 ? width * height : 0;
};

describe('clampSize', () => {
  const bounds = { width: 800, height: 600 };

  it('keeps a size that already fits', () => {
    expect(clampSize({ width: 300, height: 200 }, bounds, 8, NO_LIMITS)).toEqual({ width: 300, height: 200 });
  });

  it('shrinks a size larger than the bounds minus the gap on both sides', () => {
    expect(clampSize({ width: 2000, height: 1000 }, bounds, 8, NO_LIMITS)).toEqual({ width: 784, height: 584 });
  });

  it('grows a size up to the minimum', () => {
    expect(clampSize({ width: 10, height: 10 }, bounds, 8, { minWidth: 100, minHeight: 50 })).toEqual({ width: 100, height: 50 });
  });

  it('raises zero and negative sizes to the minimum', () => {
    expect(clampSize({ width: 0, height: -40 }, bounds, 8, { minWidth: 120, minHeight: 80 })).toEqual({ width: 120, height: 80 });
  });

  it('caps a size at the maximum', () => {
    const limits = { minWidth: 0, minHeight: 0, maxWidth: 300, maxHeight: 250 };
    expect(clampSize({ width: 500, height: 500 }, bounds, 8, limits)).toEqual({ width: 300, height: 250 });
  });

  it('lets the minimum win when it is larger than the maximum', () => {
    const limits = { minWidth: 400, minHeight: 0, maxWidth: 300 };
    expect(clampSize({ width: 100, height: 100 }, bounds, 8, limits)).toEqual({ width: 400, height: 100 });
  });

  it('lets the available area win over a minimum that does not fit', () => {
    const limits = { minWidth: 1000, minHeight: 900 };
    expect(clampSize({ width: 100, height: 100 }, bounds, 8, limits)).toEqual({ width: 784, height: 584 });
  });

  it('rounds to whole pixels', () => {
    expect(clampSize({ width: 100.4, height: 100.6 }, bounds, 0, NO_LIMITS)).toEqual({ width: 100, height: 101 });
  });
});

describe('clampPosition', () => {
  const bounds = { width: 800, height: 600 };
  const size = { width: 100, height: 100 };

  it('keeps a point that already fits', () => {
    expect(clampPosition({ x: 50, y: 60 }, size, bounds, 8)).toEqual({ x: 50, y: 60 });
  });

  it('pushes a point off the top-left edge back to the gap', () => {
    expect(clampPosition({ x: -10, y: -10 }, size, bounds, 8)).toEqual({ x: 8, y: 8 });
  });

  it('pulls a point past the bottom-right edge back inside', () => {
    expect(clampPosition({ x: 1000, y: 1000 }, size, bounds, 8)).toEqual({ x: 692, y: 492 });
  });

  it('pins a window larger than the bounds to the gap', () => {
    expect(clampPosition({ x: 300, y: 300 }, { width: 900, height: 700 }, bounds, 8)).toEqual({ x: 8, y: 8 });
  });

  it('rounds to whole pixels', () => {
    expect(clampPosition({ x: 10.6, y: 10.4 }, size, bounds, 0)).toEqual({ x: 11, y: 10 });
  });
});

describe('clampRect', () => {
  it('clamps the size first and then the position using the clamped size', () => {
    const rect = { x: 700, y: 550, width: 2000, height: 50 };
    expect(clampRect(rect, { width: 800, height: 600 }, 10, { minWidth: 0, minHeight: 100 })).toEqual({
      x: 10,
      y: 490,
      width: 780,
      height: 100
    });
  });
});

describe('getWebWindowAnchorPosition', () => {
  const size = { width: 200, height: 100 };
  const bounds = { width: 800, height: 600 };

  it.each<[WebWindowAnchor, WebWindowPoint]>([
    ['top-left', { x: 10, y: 10 }],
    ['top-center', { x: 300, y: 10 }],
    ['top-right', { x: 590, y: 10 }],
    ['center-left', { x: 10, y: 250 }],
    ['center', { x: 300, y: 250 }],
    ['center-right', { x: 590, y: 250 }],
    ['bottom-left', { x: 10, y: 490 }],
    ['bottom-center', { x: 300, y: 490 }],
    ['bottom-right', { x: 590, y: 490 }]
  ])('places %s', (anchor, expected) => {
    expect(getWebWindowAnchorPosition(anchor, size, bounds, 10)).toEqual(expected);
  });

  it('keeps an oversized window at the gap', () => {
    expect(getWebWindowAnchorPosition('bottom-right', { width: 1000, height: 800 }, bounds, 10)).toEqual({ x: 10, y: 10 });
  });
});

describe('centerPlacement', () => {
  it('centers the window', () => {
    expect(centerPlacement(createContext())).toEqual({ x: 300, y: 250 });
  });

  it('rounds half pixels', () => {
    expect(centerPlacement(createContext({ bounds: { width: 801, height: 601 } }))).toEqual({ x: 301, y: 251 });
  });

  it('ignores other windows', () => {
    const windows = [createInstance('a', { x: 300, y: 250, width: 200, height: 100 })];
    expect(centerPlacement(createContext({ windows }))).toEqual({ x: 300, y: 250 });
  });

  it('pins an oversized window to the gap', () => {
    expect(centerPlacement(createContext({ size: { width: 1000, height: 1000 } }))).toEqual({ x: 8, y: 8 });
  });
});

describe('cascadePlacement', () => {
  // 200x100 in 800x600, gap 8, offset 32: center (300, 250), start (236, 186), 10 steps per round.
  const getSlot = (step: number, round = 0): WebWindowPoint => ({ x: 236 + step * 32 + round * 32, y: 186 + step * 32 });
  const createWindowAt = (id: string, point: WebWindowPoint) => createInstance(id, { ...point, width: 200, height: 100 });

  it('starts two offsets up-left of the center when nothing is open', () => {
    expect(cascadePlacement(createContext())).toEqual(getSlot(0));
  });

  it('steps diagonally past occupied slots', () => {
    const windows = [createWindowAt('a', getSlot(0)), createWindowAt('b', getSlot(1))];
    expect(cascadePlacement(createContext({ windows }))).toEqual(getSlot(2));
  });

  it('reuses the first free slot', () => {
    const windows = [createWindowAt('b', getSlot(1)), createWindowAt('c', getSlot(2))];
    expect(cascadePlacement(createContext({ windows }))).toEqual(getSlot(0));
  });

  it('treats a window within the tolerance as occupying the slot', () => {
    const windows = [createWindowAt('a', { x: getSlot(0).x + 3, y: getSlot(0).y - 3 })];
    expect(cascadePlacement(createContext({ windows }))).toEqual(getSlot(1));
  });

  it('does not treat a window outside the tolerance as occupying the slot', () => {
    const windows = [createWindowAt('a', { x: getSlot(0).x + 4, y: getSlot(0).y })];
    expect(cascadePlacement(createContext({ windows }))).toEqual(getSlot(0));
  });

  it('wraps to a new round shifted right after the last step', () => {
    const windows = Array.from({ length: 10 }, (_, index) => createWindowAt(`w${index}`, getSlot(index)));
    expect(getSlot(9)).toEqual({ x: 524, y: 474 });
    expect(cascadePlacement(createContext({ windows }))).toEqual(getSlot(0, 1));
  });

  it('falls back to a clamped slot when every slot is occupied', () => {
    // The window fills the area, so every slot collapses onto (8, 8).
    const windows = [createInstance('a', { x: 8, y: 8, width: 784, height: 584 })];
    expect(cascadePlacement(createContext({ size: { width: 784, height: 584 }, windows }))).toEqual({ x: 8, y: 8 });
  });
});

describe('smartPlacement', () => {
  it('picks the grid point closest to the center when nothing is open', () => {
    // Grid points are 8 + 32n; the closest to (300, 250) is (296, 264).
    expect(smartPlacement(createContext())).toEqual({ x: 296, y: 264 });
  });

  it('avoids an existing window and picks the closest overlap-free spot', () => {
    const existing = createInstance('a', { x: 300, y: 250, width: 200, height: 100 });
    const point = smartPlacement(createContext({ windows: [existing] }));
    expect(getOverlapArea({ ...point, width: 200, height: 100 }, existing.rect)).toBe(0);
    expect(point).toEqual({ x: 296, y: 360 });
  });

  it('picks the least overlapping spot when every spot overlaps', () => {
    const context = createContext({
      size: { width: 200, height: 200 },
      bounds: { width: 400, height: 300 },
      gap: 0,
      cascadeOffset: 100,
      windows: [createInstance('a', { x: 0, y: 0, width: 250, height: 300 })]
    });
    expect(smartPlacement(context)).toEqual({ x: 200, y: 0 });
  });

  it('sums the overlap of several windows', () => {
    const context = createContext({
      size: { width: 100, height: 100 },
      bounds: { width: 300, height: 100 },
      gap: 0,
      cascadeOffset: 100,
      windows: [
        createInstance('a', { x: 0, y: 0, width: 100, height: 100 }),
        createInstance('b', { x: 0, y: 0, width: 100, height: 100 }),
        createInstance('c', { x: 100, y: 0, width: 50, height: 100 })
      ]
    });
    expect(smartPlacement(context)).toEqual({ x: 200, y: 0 });
  });

  it('uses the gap position for a window larger than the bounds', () => {
    expect(smartPlacement(createContext({ size: { width: 1000, height: 1000 } }))).toEqual({ x: 8, y: 8 });
  });

  it('terminates when cascadeOffset is 0', () => {
    expect(smartPlacement(createContext({ cascadeOffset: 0 }))).toBeDefined();
  });
});

describe('webWindowPlacements and resolvePlacement', () => {
  it('exposes the three built-in strategies, unchanged in LTR', () => {
    expect(Object.keys(webWindowPlacements)).toEqual(['center', 'cascade', 'smart']);
    const windows = [createInstance('a', { x: 100, y: 80, width: 200, height: 100 })];
    for (const context of [createContext({ windows }), createContext({ windows, direction: 'ltr' })]) {
      expect(webWindowPlacements.center(context)).toEqual(centerPlacement(context));
      expect(webWindowPlacements.cascade(context)).toEqual(cascadePlacement(context));
      expect(webWindowPlacements.smart(context)).toEqual(smartPlacement(context));
    }
  });

  it.each(['center', 'cascade', 'smart'] as const)('resolves %s to its built-in strategy', (name) => {
    expect(resolvePlacement(name)).toBe(webWindowPlacements[name]);
  });

  it('returns a custom placement function unchanged', () => {
    const customPlacement = () => ({ x: 1, y: 2 });
    expect(resolvePlacement(customPlacement)).toBe(customPlacement);
  });
});

describe('arrangeWindows', () => {
  const layout: WebWindowLayout = { ...WEB_WINDOW_DEFAULT_LAYOUT, gap: 10, cascadeOffset: 30 };
  const bounds = { width: 800, height: 600 };
  const createSmallWindow = (id: string, options: WebWindowOptions = {}) =>
    createInstance(id, { x: 0, y: 0, width: 200, height: 100 }, { minWidth: 0, minHeight: 0, ...options });

  it('returns no rects for an empty list', () => {
    expect(arrangeWindows('tile', [], bounds, layout)).toEqual({});
    expect(arrangeWindows('cascade', [], bounds, layout)).toEqual({});
  });

  it('tiles a single window to fill the area', () => {
    expect(arrangeWindows('tile', [createSmallWindow('a')], bounds, layout)).toEqual({
      a: { x: 10, y: 10, width: 780, height: 580 }
    });
  });

  it('tiles four windows into a 2x2 grid', () => {
    const windows = ['a', 'b', 'c', 'd'].map((id) => createSmallWindow(id));
    expect(arrangeWindows('tile', windows, bounds, layout)).toEqual({
      a: { x: 10, y: 10, width: 385, height: 285 },
      b: { x: 405, y: 10, width: 385, height: 285 },
      c: { x: 10, y: 305, width: 385, height: 285 },
      d: { x: 405, y: 305, width: 385, height: 285 }
    });
  });

  it('tiles five windows into three columns and two rows', () => {
    const windows = ['a', 'b', 'c', 'd', 'e'].map((id) => createSmallWindow(id));
    const rects = arrangeWindows('tile', windows, { width: 910, height: 610 }, layout);
    expect(rects.a).toEqual({ x: 10, y: 10, width: 290, height: 290 });
    expect(rects.c).toEqual({ x: 610, y: 10, width: 290, height: 290 });
    expect(rects.e).toEqual({ x: 310, y: 310, width: 290, height: 290 });
  });

  it('respects a minimum size larger than the tile and keeps the window inside', () => {
    const windows = [createSmallWindow('a'), createSmallWindow('b', { minWidth: 500 })];
    expect(arrangeWindows('tile', windows, bounds, layout).b).toEqual({ x: 290, y: 10, width: 500, height: 580 });
  });

  it('cascades windows diagonally and keeps their sizes', () => {
    const windows = ['a', 'b', 'c'].map((id) => createSmallWindow(id));
    expect(arrangeWindows('cascade', windows, bounds, layout)).toEqual({
      a: { x: 10, y: 10, width: 200, height: 100 },
      b: { x: 40, y: 40, width: 200, height: 100 },
      c: { x: 70, y: 70, width: 200, height: 100 }
    });
  });

  it('wraps the cascade into a new round shifted right', () => {
    // floor(min(300 - 200, 200 - 100) / 30) = 3 steps per round.
    const windows = ['a', 'b', 'c', 'd'].map((id) => createSmallWindow(id));
    const rects = arrangeWindows('cascade', windows, { width: 300, height: 200 }, layout);
    expect(rects.c).toEqual({ x: 70, y: 70, width: 200, height: 100 });
    expect(rects.d).toEqual({ x: 40, y: 10, width: 200, height: 100 });
  });

  it('shrinks oversized windows while cascading', () => {
    const big = createInstance('big', { x: 0, y: 0, width: 2000, height: 2000 });
    expect(arrangeWindows('cascade', [big], bounds, layout)).toEqual({ big: { x: 10, y: 10, width: 780, height: 580 } });
  });
});

describe('invalid cascadeOffset (0, negative, NaN) falls back to a 1px step', () => {
  const invalidOffsets = [0, -20, Number.NaN];
  const occupied = [createInstance('a', { x: 300, y: 250, width: 200, height: 100 })];

  it.each(invalidOffsets)('smartPlacement terminates with cascadeOffset %s', (cascadeOffset) => {
    const point = smartPlacement(createContext({ cascadeOffset, bounds: { width: 300, height: 200 }, windows: occupied }));
    expect(Number.isFinite(point.x) && Number.isFinite(point.y)).toBe(true);
  });

  it.each(invalidOffsets)('cascadePlacement returns finite positions with cascadeOffset %s', (cascadeOffset) => {
    const point = cascadePlacement(createContext({ cascadeOffset, windows: occupied }));
    expect(Number.isFinite(point.x) && Number.isFinite(point.y)).toBe(true);
  });

  it.each(invalidOffsets)('arrangeWindows cascade returns finite rects with cascadeOffset %s', (cascadeOffset) => {
    const windows = ['a', 'b', 'c'].map((id) => createInstance(id, { x: 0, y: 0, width: 200, height: 100 }));
    const rects = arrangeWindows('cascade', windows, { width: 800, height: 600 }, { ...WEB_WINDOW_DEFAULT_LAYOUT, cascadeOffset });
    for (const rect of Object.values(rects)) {
      expect([rect.x, rect.y, rect.width, rect.height].every(Number.isFinite)).toBe(true);
    }
    expect(rects.a).not.toEqual(rects.b);
  });
});

describe('right-to-left', () => {
  const bounds = { width: 800, height: 600 };
  /** Same distance from the right edge as `x` is from the left one. */
  const mirror = (point: WebWindowPoint, width: number): WebWindowPoint => ({ x: bounds.width - width - point.x, y: point.y });
  const mirrorWindow = (window: WebWindowInstance) =>
    createInstance(window.id, { ...window.rect, x: bounds.width - window.rect.width - window.rect.x });

  it.each(['center', 'cascade', 'smart'] as const)('mirrors the %s strategy, including the occupied slots', (name) => {
    const windows = [
      createInstance('a', { x: 100, y: 80, width: 200, height: 100 }),
      createInstance('b', { x: 132, y: 112, width: 200, height: 100 })
    ];
    const ltr = webWindowPlacements[name](createContext({ windows }));
    const rtl = webWindowPlacements[name](createContext({ windows: windows.map(mirrorWindow), direction: 'rtl' }));
    expect(rtl).toEqual(mirror(ltr, 200));
  });

  it('starts cascading from the right in RTL', () => {
    const first = webWindowPlacements.cascade(createContext({ direction: 'rtl' }));
    const second = webWindowPlacements.cascade(
      createContext({ direction: 'rtl', windows: [createInstance('a', { ...first, width: 200, height: 100 })] })
    );
    expect(second.x).toBeLessThan(first.x);
    expect(second.y).toBeGreaterThan(first.y);
  });

  it('leaves custom placements alone (they read `direction` themselves)', () => {
    const customPlacement = () => ({ x: 1, y: 2 });
    expect(resolvePlacement(customPlacement)(createContext({ direction: 'rtl' }))).toEqual({ x: 1, y: 2 });
  });

  it.each(['tile', 'cascade'] as const)('mirrors arrange("%s") in RTL', (mode) => {
    const windows = ['a', 'b', 'c'].map((id) => createInstance(id, { x: 0, y: 0, width: 200, height: 100 }));
    const ltr = arrangeWindows(mode, windows, bounds, WEB_WINDOW_DEFAULT_LAYOUT);
    const rtl = arrangeWindows(mode, windows, bounds, WEB_WINDOW_DEFAULT_LAYOUT, 'rtl');
    for (const { id } of windows) {
      expect(rtl[id]).toEqual({ ...ltr[id], x: bounds.width - ltr[id].width - ltr[id].x });
    }
    // The first window sits at the top right.
    expect(rtl.a.x + rtl.a.width).toBe(bounds.width - WEB_WINDOW_DEFAULT_LAYOUT.gap);
  });
});
