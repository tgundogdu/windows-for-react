import { isValidElement, type ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { WEB_WINDOW_DEFAULT_LAYOUT } from '../../src/defaults';
import { fitRect, isSameRect, isShallowEqual } from '../../src/manager/geometry';
import { resolveAspectRatio, resolveConfig, resolveOpacity } from '../../src/manager/resolve-config';
import type { WebWindowRegistryEntry } from '../../src/registry';
import type { WebWindowLayout, WebWindowOptions } from '../../src/types';

const Body = () => null;
const Icon = () => null;
const entry: WebWindowRegistryEntry = { component: Body, title: 'Entry title' };

const resolve = (options: WebWindowOptions = {}, registryEntry = entry, layout: WebWindowLayout = WEB_WINDOW_DEFAULT_LAYOUT) =>
  resolveConfig(options, registryEntry, layout);

describe('resolveConfig defaults', () => {
  it('fills every default for empty options', () => {
    expect(resolve()).toEqual({
      title: 'Entry title',
      icon: undefined,
      minWidth: 240,
      minHeight: 160,
      maxWidth: undefined,
      maxHeight: undefined,
      layer: 'normal',
      anchor: null,
      aspectRatio: null,
      opacity: { active: 1, inactive: 1, dragging: 1 },
      animation: { enter: 'slide-up', exit: 'pop', duration: undefined },
      draggable: true,
      resizable: true,
      closable: true,
      minimizable: true,
      showInDock: true,
      maximizable: true,
      favoritable: false,
      closeOnEscape: false,
      closeOnBackdropClick: false,
      chrome: 'default',
      className: undefined
    });
  });

  it('prefers the option title over the entry title', () => {
    expect(resolve({ title: 'Custom' }).title).toBe('Custom');
  });

  it('passes explicit options through', () => {
    const config = resolve({ maxWidth: 900, maxHeight: 700, resizable: false, closable: false, maximizable: false, chrome: 'none', className: 'x' });
    expect(config).toMatchObject({ maxWidth: 900, maxHeight: 700, resizable: false, closable: false, maximizable: false, chrome: 'none', className: 'x' });
  });
});

describe('resolveConfig layer', () => {
  it('uses the top layer for alwaysOnTop', () => {
    expect(resolve({ alwaysOnTop: true }).layer).toBe('top');
  });

  it('uses the modal layer for modals, even when alwaysOnTop is set', () => {
    expect(resolve({ modal: true }).layer).toBe('modal');
    expect(resolve({ modal: true, alwaysOnTop: true }).layer).toBe('modal');
  });
});

describe('resolveConfig behavior flags', () => {
  it('makes anchored windows non-draggable by default', () => {
    expect(resolve({ anchor: 'top-right' })).toMatchObject({ anchor: 'top-right', draggable: false });
  });

  it('keeps an explicit draggable on anchored windows', () => {
    expect(resolve({ anchor: 'top-right', draggable: true }).draggable).toBe(true);
  });

  it('makes modals non-minimizable by default', () => {
    expect(resolve({ modal: true }).minimizable).toBe(false);
  });

  it('makes windows hidden from the dock non-minimizable by default', () => {
    expect(resolve({ showInDock: false })).toMatchObject({ showInDock: false, minimizable: false });
  });

  it('keeps an explicit minimizable', () => {
    expect(resolve({ modal: true, minimizable: true }).minimizable).toBe(true);
  });

  it('closes modals on Escape by default', () => {
    expect(resolve({ modal: true }).closeOnEscape).toBe(true);
    expect(resolve({ modal: true, closeOnEscape: false }).closeOnEscape).toBe(false);
    expect(resolve({ closeOnEscape: true }).closeOnEscape).toBe(true);
  });
});

describe('resolveConfig minimum size', () => {
  it('uses the default 240x160 minimum for larger explicit sizes', () => {
    expect(resolve({ width: 500, height: 400 })).toMatchObject({ minWidth: 240, minHeight: 160 });
  });

  it('never lets the default minimum exceed an explicit size', () => {
    expect(resolve({ width: 200, height: 60 })).toMatchObject({ minWidth: 200, minHeight: 60 });
  });

  it('keeps explicit minimums even when they exceed the size', () => {
    expect(resolve({ width: 100, height: 100, minWidth: 300, minHeight: 50 })).toMatchObject({ minWidth: 300, minHeight: 50 });
  });

  it('allows an explicit minimum of 0', () => {
    expect(resolve({ minWidth: 0, minHeight: 0 })).toMatchObject({ minWidth: 0, minHeight: 0 });
  });
});

describe('resolveConfig animation', () => {
  it('falls back to the layout animation', () => {
    const layout = { ...WEB_WINDOW_DEFAULT_LAYOUT, animation: 'fade' as const };
    expect(resolve({}, entry, layout).animation).toEqual({ enter: 'fade', exit: 'fade' });
  });

  it('prefers the option animation, including false', () => {
    expect(resolve({ animation: 'zoom' }).animation).toEqual({ enter: 'zoom', exit: 'zoom' });
    expect(resolve({ animation: false }).animation).toEqual({ enter: 'none', exit: 'none' });
  });
});

describe('resolveConfig icon', () => {
  it('creates an element from the entry icon component', () => {
    const icon = resolve({}, { ...entry, icon: Icon }).icon as ReactElement<{ className: string }>;
    expect(isValidElement(icon)).toBe(true);
    expect(icon.type).toBe(Icon);
    expect(icon.props.className).toBe('rww-icon');
  });

  it('prefers the option icon', () => {
    expect(resolve({ icon: 'X' }, { ...entry, icon: Icon }).icon).toBe('X');
  });

  it('has no icon when neither defines one', () => {
    expect(resolve().icon).toBeUndefined();
  });
});

describe('resolveOpacity', () => {
  it('defaults to fully opaque', () => {
    expect(resolveOpacity()).toEqual({ active: 1, inactive: 1, dragging: 1 });
  });

  it('applies a number to every state', () => {
    expect(resolveOpacity(0.8)).toEqual({ active: 0.8, inactive: 0.8, dragging: 0.8 });
  });

  it('uses active as the fallback for the other states', () => {
    expect(resolveOpacity({ active: 0.9 })).toEqual({ active: 0.9, inactive: 0.9, dragging: 0.9 });
  });

  it('defaults active to 1 when only other states are set', () => {
    expect(resolveOpacity({ inactive: 0.5, dragging: 0.7 })).toEqual({ active: 1, inactive: 0.5, dragging: 0.7 });
  });

  it('keeps 0 values', () => {
    expect(resolveOpacity({ active: 0, inactive: 0 })).toEqual({ active: 0, inactive: 0, dragging: 0 });
  });
});

describe('resolveAspectRatio', () => {
  it('keeps true and positive numbers', () => {
    expect(resolveAspectRatio(true)).toBe(true);
    expect(resolveAspectRatio(1.5)).toBe(1.5);
  });

  it('returns null for false, undefined, zero and negative ratios', () => {
    expect(resolveAspectRatio(false)).toBeNull();
    expect(resolveAspectRatio(undefined)).toBeNull();
    expect(resolveAspectRatio(0)).toBeNull();
    expect(resolveAspectRatio(-2)).toBeNull();
  });

  it('is applied by resolveConfig', () => {
    expect(resolve({ aspectRatio: 16 / 9 }).aspectRatio).toBe(16 / 9);
  });
});

describe('isSameRect', () => {
  it('compares all four values', () => {
    const rect = { x: 1, y: 2, width: 3, height: 4 };
    expect(isSameRect(rect, { ...rect })).toBe(true);
    expect(isSameRect(rect, { ...rect, x: 0 })).toBe(false);
    expect(isSameRect(rect, { ...rect, y: 0 })).toBe(false);
    expect(isSameRect(rect, { ...rect, width: 0 })).toBe(false);
    expect(isSameRect(rect, { ...rect, height: 0 })).toBe(false);
  });
});

describe('isShallowEqual', () => {
  it('is true for the same keys with identical values', () => {
    const nested = { a: 1 };
    expect(isShallowEqual({ a: 1, b: nested }, { a: 1, b: nested })).toBe(true);
    expect(isShallowEqual({}, {})).toBe(true);
  });

  it('compares nested objects by reference', () => {
    expect(isShallowEqual({ a: { x: 1 } }, { a: { x: 1 } })).toBe(false);
  });

  it('is false for a different number of keys', () => {
    expect(isShallowEqual<Record<string, number>>({ a: 1 }, { a: 1, b: 2 })).toBe(false);
  });

  it('is false for the same key count but different keys with defined values', () => {
    expect(isShallowEqual<Record<string, number>>({ a: 1 }, { b: 1 })).toBe(false);
  });

  it('is false for the same key count but different keys holding undefined', () => {
    expect(isShallowEqual<Record<string, number | undefined>>({ a: undefined }, { b: undefined })).toBe(false);
  });

  it('uses Object.is semantics', () => {
    expect(isShallowEqual({ a: NaN }, { a: NaN })).toBe(true);
    expect(isShallowEqual({ a: 0 }, { a: -0 })).toBe(false);
  });
});

describe('fitRect', () => {
  const bounds = { width: 800, height: 600 };

  it('clamps a free window into the bounds', () => {
    const config = resolve({ minWidth: 0, minHeight: 0 });
    expect(fitRect({ x: 700, y: -20, width: 300, height: 200 }, config, bounds, 8)).toEqual({ x: 492, y: 8, width: 300, height: 200 });
  });

  it('applies the minimum size to a free window', () => {
    const config = resolve();
    expect(fitRect({ x: 10, y: 10, width: 50, height: 50 }, config, bounds, 8)).toEqual({ x: 10, y: 10, width: 240, height: 160 });
  });

  it('positions an anchored window from its anchor and ignores x/y', () => {
    const config = resolve({ anchor: 'bottom-right', minWidth: 0, minHeight: 0 });
    expect(fitRect({ x: 10, y: 10, width: 300, height: 200 }, config, bounds, 8)).toEqual({ x: 492, y: 392, width: 300, height: 200 });
  });

  it('shrinks an oversized anchored window and keeps it at the anchor', () => {
    const config = resolve({ anchor: 'center', minWidth: 0, minHeight: 0 });
    expect(fitRect({ x: 0, y: 0, width: 2000, height: 2000 }, config, bounds, 8)).toEqual({ x: 8, y: 8, width: 784, height: 584 });
  });
});
