import { describe, expect, it } from 'vitest';
import { WEB_WINDOW_DEFAULT_LAYOUT } from '../../src/defaults';
import { resolveConfig } from '../../src/manager/resolve-config';
import { resolveMessages } from '../../src/messages';
import type { WebWindowInstance, WebWindowManagerState, WebWindowOptions } from '../../src/types';
import { bringToTop, findActiveId, findTopModalId, getZIndex, isInteractive, sortByLayer } from '../../src/z-order';

const createInstance = (
  id: string,
  options: WebWindowOptions = {},
  overrides: Partial<WebWindowInstance> = {}
): WebWindowInstance => ({
  id,
  key: 'test',
  props: {},
  config: resolveConfig(options, { component: () => null, title: id }, WEB_WINDOW_DEFAULT_LAYOUT),
  rect: { x: 0, y: 0, width: 300, height: 200 },
  view: 'normal',
  restoreView: 'normal',
  status: 'open',
  ...overrides
});

const toRecord = (instances: WebWindowInstance[]) => Object.fromEntries(instances.map((instance) => [instance.id, instance]));

const createState = (instances: WebWindowInstance[]): WebWindowManagerState => ({
  windows: toRecord(instances),
  order: instances.map(({ id }) => id),
  activeId: null,
  bounds: { width: 800, height: 600 },
  favorites: [],
  messages: resolveMessages(),
  entryTexts: {},
  direction: 'ltr'
});

const normal1 = createInstance('n1');
const normal2 = createInstance('n2');
const top1 = createInstance('t1', { alwaysOnTop: true });
const modal1 = createInstance('m1', { modal: true });
const modal2 = createInstance('m2', { modal: true });
const windows = toRecord([normal1, normal2, top1, modal1, modal2]);

describe('sortByLayer', () => {
  it('orders normal, then top, then modal windows', () => {
    expect(sortByLayer(['m1', 'n1', 't1', 'n2', 'm2'], windows)).toEqual(['n1', 'n2', 't1', 'm1', 'm2']);
  });

  it('keeps the relative order inside each layer (stable)', () => {
    expect(sortByLayer(['m2', 'n2', 'm1', 'n1'], windows)).toEqual(['n2', 'n1', 'm2', 'm1']);
  });

  it('returns an empty list for an empty order', () => {
    expect(sortByLayer([], windows)).toEqual([]);
  });

  it('does not mutate the input', () => {
    const order = ['t1', 'n1'];
    sortByLayer(order, windows);
    expect(order).toEqual(['t1', 'n1']);
  });
});

describe('bringToTop', () => {
  it('moves a window to the top of its own layer only', () => {
    expect(bringToTop(['n1', 'n2', 't1', 'm1'], 'n1', windows)).toEqual(['n2', 'n1', 't1', 'm1']);
  });

  it('moves a modal above the other modals', () => {
    expect(bringToTop(['n1', 'm1', 'm2'], 'm1', windows)).toEqual(['n1', 'm2', 'm1']);
  });

  it('keeps the order when the window is already on top', () => {
    expect(bringToTop(['n1', 'n2'], 'n2', windows)).toEqual(['n1', 'n2']);
  });

  it('adds an id that was not in the order yet', () => {
    expect(bringToTop(['n1', 'm1'], 'n2', windows)).toEqual(['n1', 'n2', 'm1']);
  });
});

describe('isInteractive', () => {
  it('is true for an open window in normal or maximized view', () => {
    expect(isInteractive(createInstance('a'))).toBe(true);
    expect(isInteractive(createInstance('a', {}, { view: 'maximized' }))).toBe(true);
  });

  it('is false while closing', () => {
    expect(isInteractive(createInstance('a', {}, { status: 'closing' }))).toBe(false);
  });

  it('is false when minimized', () => {
    expect(isInteractive(createInstance('a', {}, { view: 'minimized' }))).toBe(false);
  });
});

describe('findActiveId', () => {
  it('returns the topmost window', () => {
    expect(findActiveId(['n1', 'n2'], windows)).toBe('n2');
  });

  it('skips minimized and closing windows', () => {
    const minimized = createInstance('min', {}, { view: 'minimized' });
    const closing = createInstance('closing', {}, { status: 'closing' });
    const all = { ...windows, ...toRecord([minimized, closing]) };
    expect(findActiveId(['n1', 'min', 'closing'], all)).toBe('n1');
  });

  it('returns null when no window is interactive', () => {
    const minimized = createInstance('min', {}, { view: 'minimized' });
    expect(findActiveId(['min'], toRecord([minimized]))).toBeNull();
  });

  it('returns null for an empty order', () => {
    expect(findActiveId([], {})).toBeNull();
  });
});

describe('getZIndex', () => {
  it('gives every window two slots starting at 2', () => {
    const state = createState([normal1, normal2, modal1]);
    expect(getZIndex(state, 'n1')).toBe(2);
    expect(getZIndex(state, 'n2')).toBe(4);
    expect(getZIndex(state, 'm1')).toBe(6);
  });

  it('returns 0 for an unknown id', () => {
    expect(getZIndex(createState([normal1]), 'missing')).toBe(0);
  });
});

describe('findTopModalId', () => {
  it('returns null without modals', () => {
    expect(findTopModalId(createState([normal1, top1]))).toBeNull();
    expect(findTopModalId(createState([]))).toBeNull();
  });

  it('returns the topmost modal', () => {
    expect(findTopModalId(createState([normal1, modal1, modal2]))).toBe('m2');
  });

  it('includes a closing modal so its backdrop can fade out', () => {
    const closingModal = createInstance('closing', { modal: true }, { status: 'closing' });
    expect(findTopModalId(createState([modal1, closingModal]))).toBe('closing');
  });

  it('skips minimized modals', () => {
    const minimizedModal = createInstance('min', { modal: true }, { view: 'minimized' });
    expect(findTopModalId(createState([modal1, minimizedModal]))).toBe('m1');
    expect(findTopModalId(createState([minimizedModal]))).toBeNull();
  });
});
