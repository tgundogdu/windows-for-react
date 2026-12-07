import { describe, expect, it, vi } from 'vitest';
import type { WebWindowPlacement } from '../../src';
import { createTestManager } from '../support/fixtures';

const BOUNDS = { width: 1000, height: 700 };

const setup = (config: Parameters<typeof createTestManager>[0] = {}) => {
  const manager = createTestManager({ layout: { placement: 'cascade' }, ...config });
  manager.setBounds(BOUNDS);
  return manager;
};

const getRect = (manager: ReturnType<typeof setup>, id: string) => manager.getWindow(id)!.rect;

/** Same distance from the right edge as `x` from the left one. */
const mirrorX = (rect: { x: number; width: number }) => BOUNDS.width - rect.width - rect.x;

describe('manager direction', () => {
  it('defaults to ltr and starts with the configured direction', () => {
    expect(setup().getDirection()).toBe('ltr');
    expect(setup({ direction: 'rtl' }).getDirection()).toBe('rtl');
    expect(setup({ direction: 'rtl' }).store.getState().direction).toBe('rtl');
  });

  it('setDirection updates the state once and ignores the current value', () => {
    const manager = setup();
    const listener = vi.fn();
    manager.store.subscribe(listener);

    manager.setDirection('ltr');
    expect(listener).not.toHaveBeenCalled();

    manager.setDirection('rtl');
    expect(manager.getDirection()).toBe('rtl');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('places new windows from the right in rtl', () => {
    const ltr = setup();
    const rtl = setup({ direction: 'rtl' });
    for (const manager of [ltr, rtl]) {
      manager.openWindow('plain', {}, { id: 'a', width: 300, height: 200 });
      manager.openWindow('plain', {}, { id: 'b', width: 300, height: 200 });
    }

    for (const id of ['a', 'b']) {
      expect(getRect(rtl, id)).toEqual({ ...getRect(ltr, id), x: mirrorX(getRect(ltr, id)) });
    }
    expect(getRect(rtl, 'b').x).toBeLessThan(getRect(rtl, 'a').x);
  });

  it('arranges from the right in rtl', () => {
    const ltr = setup();
    const rtl = setup({ direction: 'rtl' });
    for (const manager of [ltr, rtl]) {
      manager.openWindow('plain', {}, { id: 'a' });
      manager.openWindow('plain', {}, { id: 'b' });
      manager.arrange('tile');
    }

    for (const id of ['a', 'b']) {
      expect(getRect(rtl, id)).toEqual({ ...getRect(ltr, id), x: mirrorX(getRect(ltr, id)) });
    }
  });

  it('keeps open windows in place when the direction changes', () => {
    const manager = setup();
    manager.openWindow('plain', {}, { id: 'a' });
    const before = getRect(manager, 'a');

    manager.setDirection('rtl');
    expect(getRect(manager, 'a')).toBe(before);

    manager.openWindow('plain', {}, { id: 'b', width: before.width, height: before.height });
    expect(getRect(manager, 'b').x).toBeGreaterThan(before.x);
  });

  it('keeps explicit coordinates and anchors physical', () => {
    const manager = setup({ direction: 'rtl' });
    manager.openWindow('plain', {}, { id: 'a', x: 40, y: 50, width: 300, height: 200 });
    manager.openWindow('plain', {}, { id: 'b', anchor: 'top-left', width: 300, height: 200 });

    expect(getRect(manager, 'a')).toMatchObject({ x: 40, y: 50 });
    expect(getRect(manager, 'b').x).toBe(manager.layout.gap);
  });

  it('passes the direction to custom placements', () => {
    const placement = vi.fn<WebWindowPlacement>(() => ({ x: 10, y: 10 }));
    const manager = setup({ direction: 'rtl', layout: { placement } });
    manager.openWindow('plain');
    expect(placement).toHaveBeenLastCalledWith(expect.objectContaining({ direction: 'rtl' }));
  });
});
