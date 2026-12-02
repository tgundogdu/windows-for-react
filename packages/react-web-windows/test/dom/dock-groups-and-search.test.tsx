import { act, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  WEB_WINDOW_NO_DRAG_CLASS,
  WebWindowDragHandle,
  WebWindowHost,
  buildWebWindowDockGroups,
  createWebWindows,
  defineWebWindowRegistry,
  useWebWindowDockGroups,
  useWebWindowSearch,
  type WebWindowDockGroupBy,
  type WebWindowSearchNormalize
} from '../../src';
import { createTestManager } from '../support/fixtures';

type TestManager = ReturnType<typeof createTestManager>;

const open = (manager: TestManager, ...args: Parameters<TestManager['openByKey']>) => {
  let id = '';
  act(() => {
    id = manager.openByKey(...args).id;
  });
  return id;
};

const openWindows = (manager: TestManager) => Object.values(manager.store.getState().windows);

describe('buildWebWindowDockGroups', () => {
  it("groupBy 'none': one group per window with the window title and icon", () => {
    const manager = createTestManager();
    const plain = open(manager, 'plain', {}, { title: 'Custom title' });
    const greeting = open(manager, 'greeting', { name: 'Ada' });

    const groups = buildWebWindowDockGroups(manager, openWindows(manager), greeting, 'none');
    expect(groups.map((group) => group.id)).toEqual([plain, greeting]);
    expect(groups[0].title).toBe('Custom title');
    expect(groups[0].icon).toBeUndefined();
    expect(groups[1].icon).toBe(manager.getWindow(greeting)?.config.icon);
    expect(groups.map((group) => group.isActive)).toEqual([false, true]);
  });

  it("groupBy 'key': groups by registry key with the entry title, in first-opened order", () => {
    const manager = createTestManager();
    const plainA = open(manager, 'plain', {}, { title: 'A' });
    const greeting = open(manager, 'greeting', { name: 'Ada' });
    const plainB = open(manager, 'plain', {}, { title: 'B' });

    const groups = buildWebWindowDockGroups(manager, openWindows(manager), plainB, 'key');
    expect(groups.map((group) => group.id)).toEqual(['plain', 'greeting']);
    expect(groups[0].title).toBe('Plain');
    expect(groups[0].windows.map((window) => window.id)).toEqual([plainA, plainB]);
    expect(groups[0].isActive).toBe(true);
    expect(groups[1].windows.map((window) => window.id)).toEqual([greeting]);
    expect(groups[1].isActive).toBe(false);
  });

  it("groupBy 'key': uses the registry icon of the entry", () => {
    const manager = createTestManager();
    open(manager, 'greeting', { name: 'Ada' });
    const [group] = buildWebWindowDockGroups(manager, openWindows(manager), null, 'key');
    expect(group.icon).toMatchObject({ type: testRegistryIcon(manager), props: { className: 'rww-icon' } });
  });

  it('custom groupBy: groups by the returned id, which is also the title', () => {
    const manager = createTestManager();
    open(manager, 'plain');
    open(manager, 'greeting', { name: 'Ada' });
    open(manager, 'optional');
    const groupBy: WebWindowDockGroupBy = (window) => (window.key === 'greeting' ? 'People' : 'Things');

    const groups = buildWebWindowDockGroups(manager, openWindows(manager), null, groupBy);
    expect(groups.map(({ id, title, windows }) => ({ id, title, count: windows.length }))).toEqual([
      { id: 'Things', title: 'Things', count: 2 },
      { id: 'People', title: 'People', count: 1 }
    ]);
  });

  it('isMinimized is true only when every window of the group is minimized', () => {
    const manager = createTestManager();
    const first = open(manager, 'plain');
    const second = open(manager, 'plain');

    act(() => manager.minimizeWindow(first));
    expect(buildWebWindowDockGroups(manager, openWindows(manager), null, 'key')[0].isMinimized).toBe(false);

    act(() => manager.minimizeWindow(second));
    expect(buildWebWindowDockGroups(manager, openWindows(manager), null, 'key')[0].isMinimized).toBe(true);
  });

  it('returns no groups for no windows', () => {
    expect(buildWebWindowDockGroups(createTestManager(), [], null, 'key')).toEqual([]);
  });
});

/** The registry icon component of `greeting`. */
const testRegistryIcon = (manager: TestManager) => manager.registry.greeting.icon;

describe('useWebWindowDockGroups', () => {
  it('lists open windows shown in the dock, excluding showInDock: false and closing windows', async () => {
    const manager = createTestManager();
    const { result } = renderHook(() => useWebWindowDockGroups(manager));
    const plain = open(manager, 'plain');
    open(manager, 'dialog', { message: 'x' });
    const fading = open(manager, 'optional', {}, { animation: 'fade' });

    expect(result.current.map((group) => group.id)).toEqual([plain, fading]);

    await act(async () => {
      await manager.closeWindow(fading);
    });
    expect(result.current.map((group) => group.id)).toEqual([plain]);

    act(() => manager.updateWindow(plain, { showInDock: false }));
    expect(result.current).toEqual([]);
  });

  it("defaults to groupBy 'none' and accepts groupBy 'key'", () => {
    const manager = createTestManager();
    open(manager, 'plain');
    open(manager, 'plain');

    expect(renderHook(() => useWebWindowDockGroups(manager)).result.current).toHaveLength(2);
    expect(renderHook(() => useWebWindowDockGroups(manager, { groupBy: 'key' })).result.current).toHaveLength(1);
  });

  it('keeps the same array when a window only moves or resizes', () => {
    const manager = createTestManager();
    const id = open(manager, 'plain');
    const { result } = renderHook(() => useWebWindowDockGroups(manager));
    const before = result.current;

    act(() => manager.updateWindow(id, { x: 40, y: 50, width: 500, height: 400 }));
    expect(manager.getWindow(id)?.rect).toMatchObject({ x: 40, y: 50, width: 500, height: 400 });
    expect(result.current).toBe(before);
  });

  it('returns a new array when a dock-relevant field changes', () => {
    const manager = createTestManager();
    const first = open(manager, 'plain');
    open(manager, 'plain');
    const { result } = renderHook(() => useWebWindowDockGroups(manager));

    const beforeTitle = result.current;
    act(() => manager.updateWindow(first, { title: 'Renamed' }));
    expect(result.current).not.toBe(beforeTitle);
    expect(result.current[0].title).toBe('Renamed');

    const beforeFocus = result.current;
    act(() => manager.focusWindow(first));
    expect(result.current).not.toBe(beforeFocus);
    expect(result.current[0].isActive).toBe(true);

    const beforeMinimize = result.current;
    act(() => manager.minimizeWindow(first));
    expect(result.current).not.toBe(beforeMinimize);
    expect(result.current[0].isMinimized).toBe(true);
  });
});

describe('useWebWindowSearch', () => {
  it('returns every searchable entry for an empty query, in registry order', () => {
    const manager = createTestManager();
    const { result } = renderHook(() => useWebWindowSearch(manager, ''));
    expect(result.current.map((item) => item.entry.key)).toEqual(['plain', 'greeting', 'optional', 'limited', 'dialog']);
    expect(result.current.every((item) => item.score === 0)).toBe(true);
  });

  it('re-runs when the query changes', () => {
    const manager = createTestManager();
    const { result, rerender } = renderHook(({ query }) => useWebWindowSearch(manager, query), {
      initialProps: { query: 'greet' }
    });
    expect(result.current.map((item) => item.entry.key)).toEqual(['greeting']);

    rerender({ query: 'simple' });
    expect(result.current.map((item) => item.entry.key)).toEqual(['plain']);

    rerender({ query: 'no such window' });
    expect(result.current).toEqual([]);

    rerender({ query: '   ' });
    expect(result.current).toHaveLength(5);
  });

  it('never returns entries with searchable: false', () => {
    const manager = createTestManager();
    const { result } = renderHook(() => useWebWindowSearch(manager, 'hidden'));
    expect(result.current).toEqual([]);
  });

  it('matches title, keywords, category and description, case and accent insensitive', () => {
    const manager = createTestManager();
    const { result } = renderHook(() => useWebWindowSearch(manager, 'BASİCS'));
    expect(result.current.map((item) => item.entry.key).sort()).toEqual(['greeting', 'plain']);
  });

  it('applies limit', () => {
    const manager = createTestManager();
    const { result, rerender } = renderHook(({ limit }) => useWebWindowSearch(manager, '', { limit }), {
      initialProps: { limit: 2 }
    });
    expect(result.current.map((item) => item.entry.key)).toEqual(['plain', 'greeting']);

    rerender({ limit: 1 });
    expect(result.current).toHaveLength(1);
  });

  it('uses a custom normalize function', () => {
    const manager = createTestManager();
    const caseSensitive: WebWindowSearchNormalize = (text) => text.trim();
    const { result: folded } = renderHook(() => useWebWindowSearch(manager, 'greeting'));
    const { result: exact } = renderHook(() => useWebWindowSearch(manager, 'greeting', { normalize: caseSensitive }));
    expect(folded.current.map((item) => item.entry.key)).toEqual(['greeting']);
    expect(exact.current).toEqual([]);
  });

  it('keeps the same result array across re-renders with the same inputs', () => {
    const manager = createTestManager();
    const { result, rerender } = renderHook(() => useWebWindowSearch(manager, 'plain'));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});

describe('WebWindowDragHandle', () => {
  it('renders a div with the drag handle class, extra classes and passed props', () => {
    render(
      <WebWindowDragHandle className="my-handle" data-testid="handle" aria-label="Move window">
        <span>Title</span>
      </WebWindowDragHandle>
    );
    const handle = screen.getByTestId('handle');
    expect(handle.tagName).toBe('DIV');
    expect(handle.classList.contains('rww-drag-handle')).toBe(true);
    expect(handle.classList.contains('my-handle')).toBe(true);
    expect(handle.getAttribute('aria-label')).toBe('Move window');
    expect(screen.getByText('Title')).toBeTruthy();
  });

  it('exports the no-drag class name', () => {
    expect(WEB_WINDOW_NO_DRAG_CLASS).toBe('rww-no-drag');
  });

  it("provides the drag area of a window with chrome: 'none'", () => {
    const Chromeless = () => (
      <div>
        <WebWindowDragHandle data-testid="custom-handle">
          <span>Custom title bar</span>
          <button type="button" className={WEB_WINDOW_NO_DRAG_CLASS}>
            Action
          </button>
        </WebWindowDragHandle>
        <p>Body</p>
      </div>
    );
    const registry = defineWebWindowRegistry({ chromeless: { component: Chromeless, title: 'Chromeless' } });
    const manager = createWebWindows({ registry, layout: { animation: 'none' } });
    render(<WebWindowHost manager={manager} />);

    act(() => {
      manager.openWindow('chromeless', {}, { chrome: 'none' });
    });

    const handle = screen.getByTestId('custom-handle');
    expect(handle.classList.contains('rww-drag-handle')).toBe(true);
    expect(screen.getByRole('button', { name: 'Action' }).classList.contains('rww-no-drag')).toBe(true);
    // No built-in title bar: the default chrome's controls are not rendered.
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Minimize' })).toBeNull();
  });
});
