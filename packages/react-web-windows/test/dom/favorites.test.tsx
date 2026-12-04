import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  createWebWindows,
  defineWebWindowRegistry,
  useWebWindow,
  useWebWindowFavorites,
  WebWindowHost,
  type WebWindowControls
} from '../../src';
import { Plain, createTestManager } from '../support/fixtures';

// ---------------------------------------------------------------------------------------------
// useWebWindowFavorites
// ---------------------------------------------------------------------------------------------

describe('useWebWindowFavorites', () => {
  it('returns the favorites with their registry details, in favorite order', () => {
    const manager = createTestManager({ favorites: { initial: ['greeting', 'plain'] } });
    const { result } = renderHook(() => useWebWindowFavorites(manager));

    expect(result.current.map(({ key, title, category }) => ({ key, title, category }))).toEqual([
      { key: 'greeting', title: 'Greeting', category: 'Basics' },
      { key: 'plain', title: 'Plain', category: 'Basics' }
    ]);
    expect(result.current[0].icon).toBe(manager.registry.greeting.icon);
    expect(result.current[1].description).toBe('A plain window');
  });

  it('updates when favorites are added, removed or reordered', () => {
    const manager = createTestManager();
    const { result } = renderHook(() => useWebWindowFavorites(manager));
    expect(result.current).toEqual([]);

    act(() => manager.setFavorite('plain', true));
    act(() => manager.setFavorite('optional', true));
    expect(result.current.map(({ key }) => key)).toEqual(['plain', 'optional']);

    act(() => manager.setFavorites(['optional', 'plain']));
    expect(result.current.map(({ key }) => key)).toEqual(['optional', 'plain']);

    act(() => result.current[0].remove());
    expect(result.current.map(({ key }) => key)).toEqual(['plain']);
    expect(manager.getFavorites()).toEqual(['plain']);
  });

  it('counts the open windows of each favorite', async () => {
    const manager = createTestManager({ favorites: { initial: ['plain', 'optional'] } });
    const { result } = renderHook(() => useWebWindowFavorites(manager));
    expect(result.current.map(({ openCount }) => openCount)).toEqual([0, 0]);

    let firstId = '';
    act(() => {
      firstId = manager.openWindow('plain').id;
      manager.openWindow('plain');
      manager.openWindow('greeting', { name: 'not a favorite' });
    });
    expect(result.current.map(({ openCount }) => openCount)).toEqual([2, 0]);

    await act(async () => {
      await manager.closeWindow(firstId);
    });
    expect(result.current[0].openCount).toBe(1);
  });

  it('open() opens a window of the key, with optional props and options', () => {
    const manager = createTestManager({ favorites: { initial: ['optional'] } });
    const { result } = renderHook(() => useWebWindowFavorites(manager));

    let handleId = '';
    act(() => {
      handleId = result.current[0].open({ label: 'from favorites' }, { width: 420 }).id;
    });
    const instance = manager.getWindow(handleId)!;
    expect(instance.key).toBe('optional');
    expect(instance.props).toEqual({ label: 'from favorites' });
    expect(instance.rect.width).toBe(420);
  });

  it('open() respects maxInstances (focuses an open window instead)', () => {
    const manager = createTestManager({ favorites: { initial: ['limited'] } });
    const { result } = renderHook(() => useWebWindowFavorites(manager));

    act(() => {
      result.current[0].open();
      result.current[0].open();
    });
    let thirdId = '';
    act(() => {
      thirdId = result.current[0].open().id;
    });
    expect(result.current[0].openCount).toBe(2);
    expect(manager.store.getState().activeId).toBe(thirdId);
  });

  it('keeps the same array while unrelated state changes (moving, focusing windows)', () => {
    const manager = createTestManager({ favorites: { initial: ['plain'] } });
    let id = '';
    act(() => {
      id = manager.openWindow('plain').id;
      manager.openWindow('optional');
    });
    const { result } = renderHook(() => useWebWindowFavorites(manager));
    const before = result.current;

    act(() => {
      manager.updateWindow(id, { x: 50, y: 60 });
      manager.focusWindow(id);
      manager.minimizeWindow(id);
    });
    expect(result.current).toBe(before);
  });
});

// ---------------------------------------------------------------------------------------------
// useWebWindow: favorite state of the window's own key
// ---------------------------------------------------------------------------------------------

let controls!: WebWindowControls<unknown>;
const FavoriteProbe = () => {
  controls = useWebWindow();
  return <p>favorite:{String(controls.isFavorite)}</p>;
};

const probeRegistry = defineWebWindowRegistry({
  probe: { component: FavoriteProbe, title: 'Probe' },
  other: { component: Plain, title: 'Other' }
});

const createProbeManager = (initial: string[] = []) =>
  createWebWindows({
    registry: probeRegistry,
    layout: { animation: false },
    favorites: { initial }
  });

describe('useWebWindow favorites', () => {
  it('reports and toggles the favorite state of its own registry key', () => {
    const manager = createProbeManager();
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('probe');
    });
    expect(screen.getByText('favorite:false')).toBeTruthy();

    act(() => controls.toggleFavorite());
    expect(manager.getFavorites()).toEqual(['probe']);
    expect(screen.getByText('favorite:true')).toBeTruthy();

    act(() => manager.setFavorite('probe', false));
    expect(screen.getByText('favorite:false')).toBeTruthy();
  });

  it('is not affected by other keys becoming favorites', () => {
    const manager = createProbeManager();
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('probe');
    });
    act(() => manager.setFavorite('other', true));
    expect(controls.isFavorite).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------
// Default chrome: star button
// ---------------------------------------------------------------------------------------------

describe('favorite button in the default title bar', () => {
  const openPlain = (manager: ReturnType<typeof createTestManager>, favoritable = true) =>
    act(() => {
      manager.openWindow('plain', {}, { favoritable });
    });

  it('is not shown by default', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    openPlain(manager, false);
    expect(screen.queryByRole('button', { name: 'Add to favorites' })).toBeNull();
  });

  it('adds and removes the key, with matching label, pressed state and active marker', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    openPlain(manager);

    const button = screen.getByRole('button', { name: 'Add to favorites' });
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.hasAttribute('data-favorite')).toBe(false);

    await userEvent.click(button);
    expect(manager.isFavorite('plain')).toBe(true);
    const active = screen.getByRole('button', { name: 'Remove from favorites' });
    expect(active.getAttribute('aria-pressed')).toBe('true');
    expect(active.hasAttribute('data-favorite')).toBe(true);
    expect(active.querySelector('svg')!.getAttribute('fill')).toBe('currentColor');

    await userEvent.click(active);
    expect(manager.isFavorite('plain')).toBe(false);
  });

  it('every window of the same key shows the same state', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    openPlain(manager);
    openPlain(manager);

    act(() => manager.setFavorite('plain', true));
    expect(screen.getAllByRole('button', { name: 'Remove from favorites' })).toHaveLength(2);
  });

  it('uses the manager messages', () => {
    const manager = createTestManager({
      favorites: { initial: ['plain'] },
      messages: { window: { addFavorite: 'Favorilere ekle', removeFavorite: 'Favorilerden çıkar' } }
    });
    render(<WebWindowHost manager={manager} />);
    openPlain(manager);
    expect(screen.getByRole('button', { name: 'Favorilerden çıkar' })).toBeTruthy();
  });
});
