import { act, render, renderHook, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createWebWindows,
  defineWebWindowRegistry,
  useWebWindow,
  useWebWindowCloseGuard,
  WebWindowHost,
  type WebWindowCloseGuard,
  type WebWindowControls
} from '../../src';
import { createTestManager } from '../support/fixtures';

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------------------------
// Local registry
// ---------------------------------------------------------------------------------------------

let controls!: WebWindowControls<string>;
const ControlsProbe = () => {
  controls = useWebWindow<string>();
  return (
    <p>
      view:{controls.view} active:{String(controls.isActive)}
    </p>
  );
};

const GuardChild = ({ guard }: { guard: WebWindowCloseGuard }) => {
  useWebWindowCloseGuard(guard);
  return <p>guarded</p>;
};
const Guarded = ({ guard, enabled = true }: { guard: WebWindowCloseGuard; enabled?: boolean }) =>
  enabled ? <GuardChild guard={guard} /> : <p>unguarded</p>;

const renderCounts = new Map<string, number>();
const Counted = ({ label }: { label: string }) => {
  renderCounts.set(label, (renderCounts.get(label) ?? 0) + 1);
  return <p>{label}</p>;
};

const registry = defineWebWindowRegistry({
  probe: { component: ControlsProbe, title: 'Probe' },
  guarded: { component: Guarded, title: 'Guarded' },
  counted: { component: Counted, title: 'Counted' }
});

const createManager = () => createWebWindows({ registry, layout: { animation: false } });
type Manager = ReturnType<typeof createManager>;

const renderHost = () => {
  const manager = createManager();
  render(<WebWindowHost manager={manager} />);
  return manager;
};

const open = (manager: Manager, ...args: Parameters<Manager['openWindow']>) => {
  let handle!: ReturnType<Manager['openWindow']>;
  act(() => {
    handle = manager.openWindow(...args);
  });
  return handle;
};

// ---------------------------------------------------------------------------------------------

describe('useWebWindow', () => {
  it('exposes the id, view and active state of its window', () => {
    const manager = renderHost();
    const handle = open(manager, 'probe');

    expect(controls.id).toBe(handle.id);
    expect(controls.view).toBe('normal');
    expect(controls.isActive).toBe(true);
    expect(screen.getByText('view:normal active:true')).toBeTruthy();
  });

  it('tracks isActive when another window takes focus', () => {
    const own = renderHost();
    const probe = open(own, 'probe');
    open(own, 'counted', { label: 'other' });
    expect(screen.getByText('view:normal active:false')).toBeTruthy();

    act(() => controls.focus());
    expect(own.store.getState().activeId).toBe(probe.id);
    expect(screen.getByText('view:normal active:true')).toBeTruthy();
  });

  it('minimize, maximize, restore and toggleMaximize change the view', () => {
    const manager = renderHost();
    const handle = open(manager, 'probe');

    act(() => controls.maximize());
    expect(manager.getWindow(handle.id)?.view).toBe('maximized');
    expect(screen.getByText('view:maximized active:true')).toBeTruthy();

    act(() => controls.restore());
    expect(controls.view).toBe('normal');

    act(() => controls.toggleMaximize());
    expect(controls.view).toBe('maximized');
    act(() => controls.toggleMaximize());
    expect(controls.view).toBe('normal');
  });

  it('minimize hides the window and focus brings it back', async () => {
    const manager = renderHost();
    const handle = open(manager, 'probe');

    await act(async () => controls.minimize());
    expect(manager.getWindow(handle.id)?.view).toBe('minimized');
    expect(controls.isActive).toBe(false);

    act(() => controls.focus());
    expect(manager.getWindow(handle.id)?.view).toBe('normal');
    expect(controls.isActive).toBe(true);
  });

  it('update and setTitle patch the window', () => {
    const manager = renderHost();
    const handle = open(manager, 'probe');

    act(() => controls.update({ width: 500, height: 300 }));
    expect(manager.getWindow(handle.id)?.rect).toMatchObject({ width: 500, height: 300 });

    act(() => controls.setTitle('Renamed'));
    expect(screen.getByRole('dialog', { name: 'Renamed' })).toBeTruthy();
  });

  it('close(result) resolves the handle result and removes the window', async () => {
    const manager = renderHost();
    const handle = open(manager, 'probe');

    let closed!: boolean;
    await act(async () => {
      closed = await controls.close('done');
    });
    expect(closed).toBe(true);
    await expect(handle.result).resolves.toBe('done');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('throws a helpful error when used outside a window', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ControlsProbe />)).toThrow('[react-web-windows] useWebWindow must be used inside a window.');
  });
});

describe('useWebWindowCloseGuard', () => {
  it('vetoes closing with a sync guard', async () => {
    const manager = renderHost();
    const handle = open(manager, 'guarded', { guard: () => false });

    let closed!: boolean;
    await act(async () => {
      closed = await manager.closeWindow(handle.id);
    });
    expect(closed).toBe(false);
    expect(screen.getByRole('dialog', { name: 'Guarded' })).toBeTruthy();
  });

  it('vetoes closing with an async guard', async () => {
    const manager = renderHost();
    const handle = open(manager, 'guarded', { guard: () => Promise.resolve(false) });

    let closed!: boolean;
    await act(async () => {
      closed = await manager.closeWindow(handle.id);
    });
    expect(closed).toBe(false);
    expect(manager.isOpen(handle.id)).toBe(true);
  });

  it('allows closing when the guard returns true', async () => {
    const manager = renderHost();
    const guard = vi.fn(() => Promise.resolve(true));
    const handle = open(manager, 'guarded', { guard });

    await act(async () => {
      await manager.closeWindow(handle.id, 'ok');
    });
    expect(guard).toHaveBeenCalledOnce();
    await expect(handle.result).resolves.toBe('ok');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('uses the latest guard function passed on re-render', async () => {
    const manager = renderHost();
    const handle = open(manager, 'guarded', { guard: () => false });
    act(() => manager.setWindowProps(handle.id, { guard: () => true }));

    let closed!: boolean;
    await act(async () => {
      closed = await manager.closeWindow(handle.id);
    });
    expect(closed).toBe(true);
  });

  it('is bypassed with force', async () => {
    const manager = renderHost();
    const handle = open(manager, 'guarded', { guard: () => false });

    await act(async () => {
      await manager.closeWindow(handle.id, undefined, { force: true });
    });
    expect(manager.getWindow(handle.id)).toBeUndefined();
  });

  it('is unregistered when the component unmounts', async () => {
    const manager = renderHost();
    const guard = vi.fn(() => false);
    const handle = open(manager, 'guarded', { guard });
    act(() => manager.setWindowProps(handle.id, { guard, enabled: false }));
    expect(screen.getByText('unguarded')).toBeTruthy();

    let closed!: boolean;
    await act(async () => {
      closed = await manager.closeWindow(handle.id);
    });
    expect(closed).toBe(true);
    expect(guard).not.toHaveBeenCalled();
  });

  it('throws a helpful error when used outside a window', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<GuardChild guard={() => true} />)).toThrow(
      '[react-web-windows] useWebWindowCloseGuard must be used inside a window.'
    );
  });
});

describe('manager hooks', () => {
  it('useWindows returns open windows and re-renders on changes', async () => {
    const manager = createTestManager();
    const { result } = renderHook(() => manager.useWindows());
    expect(result.current).toEqual([]);

    let first!: ReturnType<typeof manager.openWindow>;
    act(() => {
      first = manager.openWindow('plain');
      manager.openWindow('greeting', { name: 'Ada' });
    });
    expect(result.current.map((instance) => instance.key)).toEqual(['plain', 'greeting']);

    await act(async () => {
      await manager.closeWindow(first.id);
    });
    expect(result.current.map((instance) => instance.key)).toEqual(['greeting']);
  });

  it('useWindows keeps the same array when nothing relevant changed', () => {
    const manager = createTestManager();
    act(() => {
      manager.openWindow('plain');
    });
    const { result } = renderHook(() => manager.useWindows());
    const before = result.current;

    act(() => manager.setBounds({ width: 1000, height: 700 }));
    expect(result.current).toBe(before);
  });

  it('useActiveWindowId follows focus', () => {
    const manager = createTestManager();
    const { result } = renderHook(() => manager.useActiveWindowId());
    expect(result.current).toBeNull();

    let first!: ReturnType<typeof manager.openWindow>;
    let second!: ReturnType<typeof manager.openWindow>;
    act(() => {
      first = manager.openWindow('plain');
      second = manager.openWindow('optional');
    });
    expect(result.current).toBe(second.id);

    act(() => manager.focusWindow(first.id));
    expect(result.current).toBe(first.id);

    act(() => manager.minimizeWindow(first.id));
    expect(result.current).toBe(second.id);
  });

  it('useManagerState selects any slice of the state', () => {
    const manager = createTestManager();
    let renders = 0;
    const { result } = renderHook(() => {
      renders++;
      return manager.useManagerState((state) => state.order.length);
    });
    expect(result.current).toBe(0);

    let handle!: ReturnType<typeof manager.openWindow>;
    act(() => {
      handle = manager.openWindow('plain');
    });
    expect(result.current).toBe(1);

    const rendersAfterOpen = renders;
    act(() => manager.updateWindow(handle.id, { x: 50, y: 60 }));
    expect(result.current).toBe(1);
    expect(renders).toBe(rendersAfterOpen);
  });

  it('useLayoutSnapshot reflects open windows and the active id', async () => {
    const manager = createTestManager();
    const { result } = renderHook(() => manager.useLayoutSnapshot());
    expect(result.current.windows).toEqual([]);
    expect(result.current.activeId).toBeNull();

    let handle!: ReturnType<typeof manager.openWindow>;
    act(() => {
      handle = manager.openWindow('greeting', { name: 'Ada' });
    });
    expect(result.current.version).toBe(1);
    expect(result.current.activeId).toBe(handle.id);
    expect(result.current.windows).toHaveLength(1);
    expect(result.current.windows[0]).toMatchObject({ id: handle.id, key: 'greeting', props: { name: 'Ada' } });

    act(() => manager.updateWindow(handle.id, { x: 20, y: 30 }));
    expect(result.current.windows[0].rect).toMatchObject({ x: 20, y: 30 });

    await act(async () => {
      await manager.closeWindow(handle.id);
    });
    expect(result.current.windows).toEqual([]);
    expect(result.current.activeId).toBeNull();
  });

  it('useLayoutSnapshot returns a stable object between unrelated renders', () => {
    const manager = createTestManager();
    act(() => {
      manager.openWindow('plain');
    });
    const { result, rerender } = renderHook(() => manager.useLayoutSnapshot());
    const before = result.current;
    rerender();
    expect(result.current).toBe(before);
  });
});

describe('WindowContent memoization', () => {
  it('does not re-render content on focus, move, resize or view changes', async () => {
    renderCounts.clear();
    const manager = renderHost();
    const first = open(manager, 'counted', { label: 'first' });
    open(manager, 'counted', { label: 'second' });
    expect(renderCounts.get('first')).toBe(1);
    expect(renderCounts.get('second')).toBe(1);

    act(() => manager.focusWindow(first.id));
    act(() => manager.updateWindow(first.id, { x: 40, y: 50, width: 500 }));
    act(() => manager.maximizeWindow(first.id));
    act(() => manager.restoreWindow(first.id));
    act(() => manager.setBounds({ width: 1000, height: 700 }));

    expect(renderCounts.get('first')).toBe(1);
    expect(renderCounts.get('second')).toBe(1);
  });

  it('re-renders only the window whose props changed with setWindowProps', () => {
    renderCounts.clear();
    const manager = renderHost();
    const first = open(manager, 'counted', { label: 'first' });
    open(manager, 'counted', { label: 'second' });

    act(() => manager.setWindowProps(first.id, { label: 'first' }));
    expect(renderCounts.get('first')).toBe(2);
    expect(renderCounts.get('second')).toBe(1);
  });
});
