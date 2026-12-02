import { describe, expect, it, vi } from 'vitest';
import { createWebWindows, defineWebWindowRegistry, WEB_WINDOW_DEFAULT_LAYOUT } from '../../src';
import { resolveConfig } from '../../src/manager/resolve-config';
import { pickSnapshotOptions } from '../../src/manager/snapshot';
import { Plain, createTestManager } from '../support/fixtures';

const flaggedRegistry = defineWebWindowRegistry({
  first: { component: Plain, title: 'First', favorite: true },
  second: { component: Plain, title: 'Second' },
  third: { component: Plain, title: 'Third', favorite: true }
});

describe('initial favorites', () => {
  it('is empty without registry flags or an initial list', () => {
    const manager = createTestManager();
    expect(manager.getFavorites()).toEqual([]);
    expect(manager.store.getState().favorites).toEqual([]);
  });

  it('uses registry entries marked favorite: true, in registry order', () => {
    const manager = createWebWindows({ registry: flaggedRegistry });
    expect(manager.getFavorites()).toEqual(['first', 'third']);
  });

  it('prefers the stored initial list over registry flags and keeps its order', () => {
    const manager = createWebWindows({ registry: flaggedRegistry, favorites: { initial: ['second', 'first'] } });
    expect(manager.getFavorites()).toEqual(['second', 'first']);
  });

  it('an empty initial list means no favorites, even with registry flags', () => {
    const manager = createWebWindows({ registry: flaggedRegistry, favorites: { initial: [] } });
    expect(manager.getFavorites()).toEqual([]);
  });

  it('drops unknown keys (e.g. removed from the registry), inherited object keys and duplicates', () => {
    const manager = createWebWindows({
      registry: flaggedRegistry,
      favorites: { initial: ['third', 'removed-module', 'toString', 'third', 'first'] }
    });
    expect(manager.getFavorites()).toEqual(['third', 'first']);
  });

  it('does not call onChange for the initial value', () => {
    const onChange = vi.fn();
    createWebWindows({ registry: flaggedRegistry, favorites: { initial: ['second'], onChange } });
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('changing favorites', () => {
  it('setFavorite adds to the end and removes', () => {
    const manager = createTestManager();
    manager.setFavorite('greeting', true);
    manager.setFavorite('plain', true);
    expect(manager.getFavorites()).toEqual(['greeting', 'plain']);

    manager.setFavorite('greeting', false);
    expect(manager.getFavorites()).toEqual(['plain']);
  });

  it('isFavorite reflects the list', () => {
    const manager = createTestManager({ favorites: { initial: ['plain'] } });
    expect(manager.isFavorite('plain')).toBe(true);
    expect(manager.isFavorite('greeting')).toBe(false);
  });

  it('toggleFavorite flips one key', () => {
    const manager = createTestManager();
    manager.toggleFavorite('dialog');
    expect(manager.isFavorite('dialog')).toBe(true);
    manager.toggleFavorite('dialog');
    expect(manager.isFavorite('dialog')).toBe(false);
  });

  it('setFavorites replaces the list, dropping unknown and duplicate keys', () => {
    const manager = createTestManager({ favorites: { initial: ['plain'] } });
    // Keys can come from untyped sources at runtime.
    manager.setFavorites(['optional', 'nope', 'greeting', 'optional'] as never[]);
    expect(manager.getFavorites()).toEqual(['optional', 'greeting']);
  });

  it('ignores unknown keys', () => {
    const onChange = vi.fn();
    const manager = createTestManager({ favorites: { onChange } });
    manager.setFavorite('nope' as never, true);
    manager.toggleFavorite('nope' as never);
    expect(manager.getFavorites()).toEqual([]);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('calls onChange with the new list after each change', () => {
    const onChange = vi.fn();
    const manager = createTestManager({ favorites: { onChange } });

    manager.setFavorite('plain', true);
    manager.toggleFavorite('greeting');
    manager.setFavorites(['greeting', 'plain']);
    manager.setFavorite('plain', false);

    expect(onChange.mock.calls).toEqual([[['plain']], [['plain', 'greeting']], [['greeting', 'plain']], [['greeting']]]);
  });

  it('does not notify onChange or subscribers when nothing changes', () => {
    const onChange = vi.fn();
    const manager = createTestManager({ favorites: { initial: ['plain', 'greeting'], onChange } });
    const listener = vi.fn();
    manager.store.subscribe(listener);

    manager.setFavorite('plain', true);
    manager.setFavorite('optional', false);
    manager.setFavorites(['plain', 'greeting', 'plain']);

    expect(onChange).not.toHaveBeenCalled();
    expect(listener).not.toHaveBeenCalled();
  });

  it('reordering with setFavorites counts as a change', () => {
    const onChange = vi.fn();
    const manager = createTestManager({ favorites: { initial: ['plain', 'greeting'], onChange } });
    manager.setFavorites(['greeting', 'plain']);
    expect(onChange).toHaveBeenCalledWith(['greeting', 'plain']);
  });

  it('getFavorites returns a list that later changes do not mutate', () => {
    const manager = createTestManager({ favorites: { initial: ['plain'] } });
    const before = manager.getFavorites();
    manager.setFavorite('greeting', true);
    expect(before).toEqual(['plain']);
  });
});

describe('favorites and windows are independent', () => {
  it('favorites refer to registry keys, whatever windows are open', () => {
    const manager = createTestManager({ favorites: { initial: ['greeting'] } });
    const handle = manager.openWindow('greeting', { name: 'Ada' });
    void manager.closeWindow(handle.id);
    expect(manager.getFavorites()).toEqual(['greeting']);
  });

  it('changing favorites keeps the window state references', () => {
    const manager = createTestManager();
    manager.openWindow('plain');
    const { windows, order } = manager.store.getState();

    manager.toggleFavorite('plain');
    expect(manager.store.getState().windows).toBe(windows);
    expect(manager.store.getState().order).toBe(order);
  });

  it('favorites are not part of layout snapshots', () => {
    const manager = createTestManager({ favorites: { initial: ['plain'] } });
    manager.openWindow('plain');
    expect(JSON.stringify(manager.getLayoutSnapshot())).not.toContain('favorites');
  });
});

describe('favoritable option', () => {
  const entry = { component: Plain, title: 'Entry' };

  it('is off by default and resolved from the options', () => {
    expect(resolveConfig({}, entry, WEB_WINDOW_DEFAULT_LAYOUT).favoritable).toBe(false);
    expect(resolveConfig({ favoritable: true }, entry, WEB_WINDOW_DEFAULT_LAYOUT).favoritable).toBe(true);
  });

  it('can come from manager or registry defaults', () => {
    const manager = createTestManager({ defaults: { favoritable: true } });
    expect(manager.getWindow(manager.openWindow('plain').id)!.config.favoritable).toBe(true);
  });

  it('survives layout snapshots', () => {
    expect(pickSnapshotOptions({ favoritable: true })).toEqual({ favoritable: true });
  });
});
