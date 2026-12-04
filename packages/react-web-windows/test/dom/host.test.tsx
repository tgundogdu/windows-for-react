import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { lazy, type ComponentType } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createWebWindows,
  defineWebWindowRegistry,
  WebWindowHost,
  type RenderWebWindowError,
  type WebWindowChromeProps
} from '../../src';
import { setHostSize } from '../support/dom-environment';
import { createTestManager } from '../support/fixtures';

type TestManager = ReturnType<typeof createTestManager>;

const getLayer = () => document.querySelector<HTMLElement>('[data-rww-layer]')!;
const getFrame = (name: string) => screen.getByRole('dialog', { name });
/** The Rnd wrapper around a frame: it carries z-index, opacity and display. */
const getWrapper = (frame: HTMLElement) => frame.parentElement!;

const open = (manager: TestManager, ...args: Parameters<TestManager['openWindow']>) => {
  let handle!: ReturnType<TestManager['openWindow']>;
  act(() => {
    handle = manager.openWindow(...args);
  });
  return handle;
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('WebWindowHost: layer placement', () => {
  it('portals the layer into document.body by default', () => {
    const manager = createTestManager();
    const { container } = render(<WebWindowHost manager={manager} />);

    const layer = getLayer();
    expect(layer.parentElement).toBe(document.body);
    expect(container.contains(layer)).toBe(false);
    expect(layer.hasAttribute('data-contained')).toBe(false);
  });

  it('renders the layer in place when contained', () => {
    const manager = createTestManager();
    const { container } = render(<WebWindowHost manager={manager} contained />);

    const layer = getLayer();
    expect(layer.parentElement).toBe(container);
    expect(layer.getAttribute('data-contained')).toBe('true');
  });

  it('portals into a custom portalContainer', () => {
    const target = document.createElement('div');
    document.body.appendChild(target);
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} portalContainer={target} />);

    expect(getLayer().parentElement).toBe(target);
    target.remove();
  });

  it('applies layout.zIndex and classNames.layer to the layer', () => {
    const manager = createTestManager({ layout: { zIndex: 123 } });
    render(<WebWindowHost manager={manager} classNames={{ layer: 'my-layer' }} />);

    const layer = getLayer();
    expect(layer.style.zIndex).toBe('123');
    expect(layer.classList.contains('rww-layer')).toBe(true);
    expect(layer.classList.contains('my-layer')).toBe(true);
  });

  it('pushes the host size to the manager bounds on mount', () => {
    setHostSize(900, 600);
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);

    expect(manager.store.getState().bounds).toEqual({ width: 900, height: 600 });
  });
});

describe('WebWindowHost: window frame semantics', () => {
  it('renders windows as dialogs labelled by the default chrome title', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain');

    const frame = getFrame('Plain');
    const labelledBy = frame.getAttribute('aria-labelledby')!;
    expect(document.getElementById(labelledBy)?.textContent).toBe('Plain');
    expect(frame.hasAttribute('aria-label')).toBe(false);
    expect(frame.hasAttribute('aria-modal')).toBe(false);
    expect(frame.getAttribute('data-rww-window-id')).toBe(handle.id);
    expect(frame.getAttribute('data-active')).toBe('true');
    expect(frame.getAttribute('data-view')).toBe('normal');
    expect(frame.getAttribute('data-status')).toBe('open');
  });

  it('uses aria-label when chrome is none and renders only the content', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain', {}, { chrome: 'none' });

    const frame = getFrame('Plain');
    expect(frame.getAttribute('aria-label')).toBe('Plain');
    expect(frame.hasAttribute('aria-labelledby')).toBe(false);
    expect(within(frame).getByText('plain body')).toBeTruthy();
    expect(within(frame).queryByRole('button')).toBeNull();
    expect(frame.querySelector('.rww-header')).toBeNull();
  });

  it('marks modal windows with aria-modal', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'dialog', { message: 'Sure?' });

    expect(getFrame('Confirm').getAttribute('aria-modal')).toBe('true');
  });

  it('marks only the active window with data-active and reflects view changes', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const first = open(manager, 'plain');
    open(manager, 'greeting', { name: 'Ada' });

    expect(getFrame('Plain').hasAttribute('data-active')).toBe(false);
    expect(getFrame('Greeting').getAttribute('data-active')).toBe('true');

    act(() => manager.maximizeWindow(first.id));
    expect(getFrame('Plain').getAttribute('data-view')).toBe('maximized');
    expect(getFrame('Plain').getAttribute('data-active')).toBe('true');
  });
});

describe('WebWindowHost: default chrome', () => {
  it('renders minimize, maximize and close buttons with default labels', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain');
    const frame = getFrame('Plain');

    await userEvent.click(within(frame).getByRole('button', { name: 'Maximize' }));
    expect(manager.getWindow(handle.id)?.view).toBe('maximized');

    await userEvent.click(within(frame).getByRole('button', { name: 'Restore' }));
    expect(manager.getWindow(handle.id)?.view).toBe('normal');

    await userEvent.click(within(frame).getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await expect(handle.result).resolves.toBeUndefined();
  });

  it('minimizes from the title bar button', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain');

    await act(async () => {
      await userEvent.click(within(getFrame('Plain')).getByRole('button', { name: 'Minimize' }));
    });
    expect(manager.getWindow(handle.id)?.view).toBe('minimized');
  });

  it('uses the manager messages', () => {
    const manager = createTestManager({
      messages: { window: { minimize: 'Küçült', maximize: 'Büyüt', close: 'Kapat', restore: 'Geri al' } }
    });
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain');
    const frame = getFrame('Plain');

    expect(within(frame).getByRole('button', { name: 'Küçült' })).toBeTruthy();
    expect(within(frame).getByRole('button', { name: 'Büyüt' }).getAttribute('title')).toBe('Büyüt');
    expect(within(frame).getByRole('button', { name: 'Kapat' })).toBeTruthy();

    act(() => manager.maximizeWindow(handle.id));
    expect(within(frame).getByRole('button', { name: 'Geri al' })).toBeTruthy();
  });

  it('falls back to English for the messages not given', () => {
    const manager = createTestManager({ messages: { window: { close: 'Kapat' } } });
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain');
    const frame = getFrame('Plain');

    expect(within(frame).getByRole('button', { name: 'Kapat' })).toBeTruthy();
    expect(within(frame).getByRole('button', { name: 'Maximize' })).toBeTruthy();
  });

  it('applies classNames to each part and config.className to the frame', () => {
    const manager = createTestManager();
    const classNames = {
      frame: 'c-frame',
      header: 'c-header',
      title: 'c-title',
      controls: 'c-controls',
      content: 'c-content',
      backdrop: 'c-backdrop'
    };
    render(<WebWindowHost manager={manager} classNames={classNames} />);
    open(manager, 'dialog', { message: 'Sure?' }, { className: 'own-class' });

    const frame = getFrame('Confirm');
    expect(frame.classList.contains('rww-frame')).toBe(true);
    expect(frame.classList.contains('c-frame')).toBe(true);
    expect(frame.classList.contains('own-class')).toBe(true);
    expect(frame.querySelector('.rww-header')!.classList.contains('c-header')).toBe(true);
    expect(frame.querySelector('.rww-title')!.classList.contains('c-title')).toBe(true);
    expect(frame.querySelector('.rww-controls')!.classList.contains('c-controls')).toBe(true);
    expect(frame.querySelector('.rww-content')!.classList.contains('c-content')).toBe(true);
    expect(document.querySelector('.rww-backdrop')!.classList.contains('c-backdrop')).toBe(true);
  });

  it('hides buttons the window does not allow', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain', {}, { minimizable: false, maximizable: false, closable: false });

    expect(within(getFrame('Plain')).queryByRole('button')).toBeNull();
  });

  it('hides minimize for modal windows by default', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'dialog', { message: 'Sure?' });

    const frame = getFrame('Confirm');
    expect(within(frame).queryByRole('button', { name: 'Minimize' })).toBeNull();
    expect(within(frame).getByRole('button', { name: 'Maximize' })).toBeTruthy();
    expect(within(frame).getByRole('button', { name: 'Close' })).toBeTruthy();
  });

  it('toggles maximize on header double-click', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain');
    const header = getFrame('Plain').querySelector<HTMLElement>('.rww-header')!;

    expect(header.classList.contains('rww-drag-handle')).toBe(true);
    await userEvent.dblClick(header);
    expect(manager.getWindow(handle.id)?.view).toBe('maximized');
    // Maximized windows can't be dragged.
    expect(header.classList.contains('rww-drag-handle')).toBe(false);

    await userEvent.dblClick(header);
    expect(manager.getWindow(handle.id)?.view).toBe('normal');
  });

  it('ignores header double-click when the window is not maximizable', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain', {}, { maximizable: false });

    await userEvent.dblClick(getFrame('Plain').querySelector<HTMLElement>('.rww-header')!);
    expect(manager.getWindow(handle.id)?.view).toBe('normal');
  });
});

describe('WebWindowHost: custom chrome', () => {
  it('passes window, controls, dragHandleProps, messages and children to the chrome component', async () => {
    const received: WebWindowChromeProps[] = [];
    const CustomChrome = (props: WebWindowChromeProps) => {
      received.push(props);
      const { window, controls, dragHandleProps, messages, children } = props;
      const labels = messages.window;
      return (
        <div>
          <div data-testid="drag" {...dragHandleProps}>
            <span id={window.titleId}>{window.title}</span>
            <span>
              view:{window.view} active:{String(window.isActive)}
            </span>
          </div>
          <button type="button" onClick={controls.toggleMaximize}>
            {labels.maximize}
          </button>
          <button type="button" onClick={controls.minimize}>
            {labels.minimize}
          </button>
          <button type="button" onClick={controls.close}>
            {labels.close}
          </button>
          <div data-testid="custom-body">{children}</div>
        </div>
      );
    };

    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'plain', {}, { chrome: CustomChrome });

    const frame = getFrame('Plain');
    expect(frame.getAttribute('aria-label')).toBe('Plain');
    expect(within(screen.getByTestId('custom-body')).getByText('plain body')).toBeTruthy();
    expect(screen.getByTestId('drag').classList.contains('rww-drag-handle')).toBe(true);

    const props = received[received.length - 1];
    expect(props.window).toMatchObject({ id: handle.id, key: 'plain', title: 'Plain', view: 'normal', isActive: true, layer: 'normal' });
    expect(props.controls).toMatchObject({ canClose: true, canMinimize: true, canMaximize: true, canFavorite: false, isFavorite: false });
    expect(props.messages.window).toEqual({
      minimize: 'Minimize',
      maximize: 'Maximize',
      restore: 'Restore',
      close: 'Close',
      addFavorite: 'Add to favorites',
      removeFavorite: 'Remove from favorites'
    });
    expect(typeof props.dragHandleProps.onDoubleClick).toBe('function');

    await userEvent.click(screen.getByRole('button', { name: 'Maximize' }));
    expect(manager.getWindow(handle.id)?.view).toBe('maximized');
    expect(screen.getByText('view:maximized active:true')).toBeTruthy();

    await userEvent.dblClick(screen.getByTestId('drag'));
    expect(manager.getWindow(handle.id)?.view).toBe('normal');

    await act(async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Minimize' }));
    });
    expect(manager.getWindow(handle.id)?.view).toBe('minimized');

    act(() => manager.restoreWindow(handle.id));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('WebWindowHost: focus on click', () => {
  it('focuses a window and raises it above the others when clicked', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const first = open(manager, 'plain');
    const second = open(manager, 'greeting', { name: 'Ada' });

    const firstWrapper = getWrapper(getFrame('Plain'));
    const secondWrapper = getWrapper(getFrame('Greeting'));
    expect(manager.store.getState().activeId).toBe(second.id);
    expect(Number(secondWrapper.style.zIndex)).toBeGreaterThan(Number(firstWrapper.style.zIndex));

    await userEvent.click(screen.getByText('plain body'));

    expect(manager.store.getState().activeId).toBe(first.id);
    expect(Number(firstWrapper.style.zIndex)).toBeGreaterThan(Number(secondWrapper.style.zIndex));
    expect(getFrame('Plain').getAttribute('data-active')).toBe('true');
  });
});

describe('WebWindowHost: loading and errors', () => {
  it('shows loadingFallback while a lazy component loads', async () => {
    let resolveLazy!: () => void;
    const LazyBody = lazy(
      () =>
        new Promise<{ default: ComponentType }>((resolve) => {
          resolveLazy = () => resolve({ default: () => <p>lazy loaded</p> });
        })
    );
    const manager = createWebWindows({
      registry: defineWebWindowRegistry({ lazy: { component: LazyBody, title: 'Lazy' } }),
      layout: { animation: false }
    });
    render(<WebWindowHost manager={manager} loadingFallback={<p>Please wait</p>} />);

    act(() => {
      manager.openWindow('lazy');
    });
    expect(within(getFrame('Lazy')).getByText('Please wait')).toBeTruthy();

    await act(async () => {
      resolveLazy();
    });
    expect(await screen.findByText('lazy loaded')).toBeTruthy();
    expect(screen.queryByText('Please wait')).toBeNull();
  });

  it('shows the default loading fallback', () => {
    const LazyBody = lazy(() => new Promise<{ default: ComponentType }>(() => {}));
    const manager = createWebWindows({
      registry: defineWebWindowRegistry({ lazy: { component: LazyBody, title: 'Lazy' } }),
      layout: { animation: false }
    });
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('lazy');
    });

    expect(within(getFrame('Lazy')).getByText('Loading…')).toBeTruthy();
  });

  describe('error boundary', () => {
    let shouldThrow = true;
    const Fragile = () => {
      if (shouldThrow) throw new Error('kaboom');
      return <p>recovered</p>;
    };
    const createErrorManager = () =>
      createWebWindows({
        registry: defineWebWindowRegistry({
          fragile: { component: Fragile, title: 'Fragile' },
          plain: { component: () => <p>still here</p>, title: 'Plain' }
        }),
        layout: { animation: false }
      });

    it('renders renderError inside the crashed window only and reset re-renders it', async () => {
      shouldThrow = true;
      const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
      const renderError: RenderWebWindowError = (error, reset) => (
        <div>
          <p>Custom error: {error.message}</p>
          <button type="button" onClick={reset}>
            Try again
          </button>
        </div>
      );
      const manager = createErrorManager();
      render(<WebWindowHost manager={manager} renderError={renderError} />);

      act(() => {
        manager.openWindow('plain');
        manager.openWindow('fragile');
      });

      const fragileFrame = getFrame('Fragile');
      expect(within(fragileFrame).getByText('Custom error: kaboom')).toBeTruthy();
      expect(within(getFrame('Plain')).getByText('still here')).toBeTruthy();
      expect(consoleError).toHaveBeenCalled();

      shouldThrow = false;
      await userEvent.click(within(fragileFrame).getByRole('button', { name: 'Try again' }));
      expect(within(fragileFrame).getByText('recovered')).toBeTruthy();
    });

    it('renders the default error UI with a working Retry button', async () => {
      shouldThrow = true;
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const manager = createErrorManager();
      render(<WebWindowHost manager={manager} />);
      act(() => {
        manager.openWindow('fragile');
      });

      const frame = getFrame('Fragile');
      expect(within(frame).getByText('Something went wrong.')).toBeTruthy();
      expect(within(frame).getByText('kaboom')).toBeTruthy();

      shouldThrow = false;
      await userEvent.click(within(frame).getByRole('button', { name: 'Retry' }));
      expect(within(frame).getByText('recovered')).toBeTruthy();
    });
  });
});
