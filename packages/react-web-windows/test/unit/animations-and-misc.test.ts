import { afterEach, describe, expect, it, vi } from 'vitest';
import { getExitDuration, prefersReducedMotion, resolveAnimation } from '../../src/animations';
import {
  DEFAULT_ENTER_ANIMATION,
  DEFAULT_EXIT_ANIMATION,
  DEFAULT_MIN_SIZE,
  DEFAULT_WINDOW_SIZE,
  WEB_WINDOW_DEFAULT_LAYOUT,
  getFallbackBounds
} from '../../src/defaults';
import { defineWebWindowRegistry } from '../../src/registry';
import type { WebWindowAnimationPreset } from '../../src/types';
import { cx } from '../../src/utils/cx';
import { createWindowId } from '../../src/utils/id';

afterEach(() => {
  vi.unstubAllGlobals();
});

const stubReducedMotion = (matches: boolean) => {
  vi.stubGlobal('window', { matchMedia: () => ({ matches }) });
};

describe('resolveAnimation', () => {
  it('uses a preset string for both directions', () => {
    expect(resolveAnimation('fade')).toEqual({ enter: 'fade', exit: 'fade' });
    expect(resolveAnimation('none')).toEqual({ enter: 'none', exit: 'none' });
  });

  it('turns false into no animation', () => {
    expect(resolveAnimation(false)).toEqual({ enter: 'none', exit: 'none' });
  });

  it('fills missing directions with slide-up and pop', () => {
    expect(resolveAnimation({})).toEqual({ enter: 'slide-up', exit: 'pop', duration: undefined });
    expect(resolveAnimation({ enter: 'zoom' })).toEqual({ enter: 'zoom', exit: 'pop', duration: undefined });
    expect(resolveAnimation({ exit: 'fade' })).toEqual({ enter: 'slide-up', exit: 'fade', duration: undefined });
  });

  it('keeps the duration override', () => {
    expect(resolveAnimation({ enter: 'flip-x', exit: 'none', duration: 300 })).toEqual({ enter: 'flip-x', exit: 'none', duration: 300 });
  });
});

describe('getExitDuration', () => {
  it('is 0 for no exit animation', () => {
    expect(getExitDuration({ enter: 'fade', exit: 'none' })).toBe(0);
    expect(getExitDuration({ enter: 'fade', exit: 'none', duration: 500 })).toBe(0);
  });

  it.each<[WebWindowAnimationPreset, number]>([
    ['fade', 120],
    ['zoom', 130],
    ['slide-up', 140],
    ['pop', 140],
    ['flip-x', 260]
  ])('uses the %s preset exit duration', (preset, expected) => {
    expect(getExitDuration({ enter: 'none', exit: preset })).toBe(expected);
  });

  it('prefers the duration override, including 0', () => {
    expect(getExitDuration({ enter: 'fade', exit: 'fade', duration: 500 })).toBe(500);
    expect(getExitDuration({ enter: 'fade', exit: 'fade', duration: 0 })).toBe(0);
  });

  it('is 0 when the user prefers reduced motion', () => {
    stubReducedMotion(true);
    expect(getExitDuration({ enter: 'fade', exit: 'fade', duration: 500 })).toBe(0);
  });
});

describe('prefersReducedMotion', () => {
  it('is false outside the browser', () => {
    expect(prefersReducedMotion()).toBe(false);
  });

  it('follows the media query', () => {
    stubReducedMotion(true);
    expect(prefersReducedMotion()).toBe(true);
    stubReducedMotion(false);
    expect(prefersReducedMotion()).toBe(false);
  });

  it('is false when matchMedia is missing', () => {
    vi.stubGlobal('window', {});
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe('defaults', () => {
  it('exposes the default animations, sizes and layout', () => {
    expect(DEFAULT_ENTER_ANIMATION).toBe('slide-up');
    expect(DEFAULT_EXIT_ANIMATION).toBe('pop');
    expect(DEFAULT_WINDOW_SIZE).toEqual({ width: 640, height: 440 });
    expect(DEFAULT_MIN_SIZE).toEqual({ width: 240, height: 160 });
    expect(WEB_WINDOW_DEFAULT_LAYOUT).toEqual({
      placement: 'cascade',
      gap: 8,
      cascadeOffset: 32,
      zIndex: 40,
      animation: { enter: 'slide-up', exit: 'pop' }
    });
  });

  it('falls back to 1280x800 outside the browser', () => {
    expect(getFallbackBounds()).toEqual({ width: 1280, height: 800 });
  });

  it('uses the window size in the browser', () => {
    vi.stubGlobal('window', { innerWidth: 1024, innerHeight: 700 });
    expect(getFallbackBounds()).toEqual({ width: 1024, height: 700 });
  });
});

describe('createWindowId', () => {
  it('prefixes the id with the registry key', () => {
    expect(createWindowId('notes')).toMatch(/^notes-[0-9a-f]{8}$/);
  });

  it('creates unique ids', () => {
    const ids = new Set(Array.from({ length: 200 }, () => createWindowId('notes')));
    expect(ids.size).toBe(200);
  });

  it('falls back to Math.random without crypto.randomUUID', () => {
    vi.stubGlobal('crypto', {});
    expect(createWindowId('chat')).toMatch(/^chat-[0-9a-z]{1,8}$/);
  });
});

describe('defineWebWindowRegistry', () => {
  it('returns the same registry object', () => {
    const registry = { notes: { component: () => null, title: 'Notes' } };
    expect(defineWebWindowRegistry(registry)).toBe(registry);
  });
});

describe('cx', () => {
  it('joins class names with a space', () => {
    expect(cx('a', 'b', 'c')).toBe('a b c');
  });

  it('skips false, null, undefined and empty strings', () => {
    expect(cx('a', false, null, undefined, '', 'b')).toBe('a b');
  });

  it('returns an empty string without class names', () => {
    expect(cx()).toBe('');
    expect(cx(false, null)).toBe('');
  });
});
