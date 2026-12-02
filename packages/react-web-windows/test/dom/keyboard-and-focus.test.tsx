import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { WebWindowHost, defineWebWindowRegistry, createWebWindows } from '../../src';
import { createTestManager } from '../support/fixtures';

type TestManager = ReturnType<typeof createTestManager>;

const open = (manager: TestManager, ...args: Parameters<TestManager['openWindow']>) => {
  let handle!: ReturnType<TestManager['openWindow']>;
  act(() => {
    handle = manager.openWindow(...args);
  });
  return handle;
};

const getBackdrop = () => document.querySelector<HTMLElement>('.rww-backdrop');

describe('Escape key', () => {
  it('closes the active modal (closeOnEscape defaults to true for modals)', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'dialog', { message: 'Sure?' });

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    await expect(handle.result).resolves.toBeUndefined();
  });

  it('does not close a normal window by default', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain');

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Plain' })).toBeTruthy();
  });

  it('closes a normal window with closeOnEscape: true', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain', {}, { closeOnEscape: true });

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('does not close a window that is not closable', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'dialog', { message: 'Sure?' }, { closable: false });

    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Confirm' })).toBeTruthy();
  });

  it('closes only the active window', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain', {}, { closeOnEscape: true });
    open(manager, 'greeting', { name: 'Ada' }, { closeOnEscape: true });

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Greeting' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Plain' })).toBeTruthy();
  });

  it('does not close when focus is inside an element outside the window', async () => {
    const manager = createTestManager();
    render(
      <>
        <input aria-label="Outside field" />
        <WebWindowHost manager={manager} />
      </>
    );
    open(manager, 'dialog', { message: 'Sure?' });

    screen.getByRole('textbox', { name: 'Outside field' }).focus();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog', { name: 'Confirm' })).toBeTruthy();
  });

  it('closes when focus is on the body', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'dialog', { message: 'Sure?' });

    (document.activeElement as HTMLElement).blur();
    expect(document.activeElement).toBe(document.body);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('modal backdrop', () => {
  it('is rendered only while a modal is open, right below it', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain');
    expect(getBackdrop()).toBeNull();

    open(manager, 'dialog', { message: 'Sure?' });
    const backdrop = getBackdrop()!;
    const modalWrapper = screen.getByRole('dialog', { name: 'Confirm' }).parentElement!;
    expect(backdrop.getAttribute('aria-hidden')).toBe('true');
    expect(Number(backdrop.style.zIndex)).toBe(Number(modalWrapper.style.zIndex) - 1);
  });

  it('does not close the modal on click by default', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    const handle = open(manager, 'dialog', { message: 'Sure?' });

    await userEvent.click(getBackdrop()!);
    expect(manager.getWindow(handle.id)).toBeDefined();
    expect(manager.store.getState().activeId).toBe(handle.id);
  });

  it('closes the modal on click with closeOnBackdropClick', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'dialog', { message: 'Sure?' }, { closeOnBackdropClick: true });

    await userEvent.click(getBackdrop()!);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(getBackdrop()).toBeNull();
  });

  it('does not close a non-closable modal on click even with closeOnBackdropClick', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'dialog', { message: 'Sure?' }, { closeOnBackdropClick: true, closable: false });

    await userEvent.click(getBackdrop()!);
    expect(screen.getByRole('dialog', { name: 'Confirm' })).toBeTruthy();
  });
});

describe('modal focus trap', () => {
  // Tab order inside the dialog: Maximize, Close (title bar), No, Yes (content).
  const renderModal = () => {
    const manager = createTestManager();
    render(
      <>
        <button type="button">Page button</button>
        <WebWindowHost manager={manager} />
      </>
    );
    open(manager, 'dialog', { message: 'Sure?' });
    const dialog = screen.getByRole('dialog', { name: 'Confirm' });
    return { manager, dialog, button: (name: string) => within(dialog).getByRole('button', { name }) };
  };

  it('Tab wraps from the last element to the first', async () => {
    const { button } = renderModal();
    button('Yes').focus();

    await userEvent.tab();
    expect(document.activeElement).toBe(button('Maximize'));
  });

  it('Shift+Tab wraps from the first element to the last', async () => {
    const { button } = renderModal();
    button('Maximize').focus();

    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button('Yes'));
  });

  it('Shift+Tab from the frame itself moves to the last element', async () => {
    const { dialog, button } = renderModal();
    expect(document.activeElement).toBe(dialog);

    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(button('Yes'));
  });

  it('Tab moves normally between elements inside the modal', async () => {
    const { button } = renderModal();
    button('Close').focus();

    await userEvent.tab();
    expect(document.activeElement).toBe(button('No'));
  });

  it('Tab keeps cycling inside the modal', async () => {
    const { dialog } = renderModal();
    for (let step = 0; step < 9; step++) {
      await userEvent.tab();
      expect(dialog.contains(document.activeElement)).toBe(true);
    }
  });

  it('Tab from the body moves focus into the top modal', async () => {
    const { button } = renderModal();
    (document.activeElement as HTMLElement).blur();
    expect(document.activeElement).toBe(document.body);

    await userEvent.tab();
    expect(document.activeElement).toBe(button('Maximize'));
  });

  it('Tab from the page behind moves focus into the top modal', async () => {
    const { button } = renderModal();
    screen.getByRole('button', { name: 'Page button' }).focus();

    await userEvent.tab();
    expect(document.activeElement).toBe(button('Maximize'));
  });

  it('Tab from a lower window moves focus into the modal', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain');
    open(manager, 'dialog', { message: 'Sure?' });
    const dialog = screen.getByRole('dialog', { name: 'Confirm' });

    within(screen.getByRole('dialog', { name: 'Plain' })).getByRole('button', { name: 'Close' }).focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(within(dialog).getByRole('button', { name: 'Maximize' }));
  });

  it('focuses the frame itself when the modal has no tabbable elements', async () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain', {}, { modal: true, chrome: 'none' });
    const dialog = screen.getByRole('dialog', { name: 'Plain' });

    await userEvent.tab();
    expect(document.activeElement).toBe(dialog);
  });
});

describe('focus restoration after a modal closes', () => {
  const renderWithOpener = () => {
    const manager = createTestManager();
    let handle: ReturnType<TestManager['openWindow']> | undefined;
    render(
      <>
        <button
          type="button"
          onClick={() => {
            handle = manager.openWindow('dialog', { message: 'Sure?' });
          }}
        >
          Open dialog
        </button>
        <button type="button">Elsewhere</button>
        <WebWindowHost manager={manager} />
      </>
    );
    const opener = screen.getByRole('button', { name: 'Open dialog' });
    return { manager, opener, getHandle: () => handle! };
  };

  it('returns focus to the opener after closing via a button', async () => {
    const { opener } = renderWithOpener();
    await userEvent.click(opener);
    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'Confirm' }));

    await userEvent.click(screen.getByRole('button', { name: 'Yes' }));
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it('returns focus to the opener after closing with Escape', async () => {
    const { opener } = renderWithOpener();
    await userEvent.click(opener);

    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it('returns focus to the opener after manager.closeWindow', async () => {
    const { manager, opener, getHandle } = renderWithOpener();
    await userEvent.click(opener);

    await act(async () => {
      await manager.closeWindow(getHandle().id);
    });
    await waitFor(() => expect(document.activeElement).toBe(opener));
  });

  it('leaves focus alone when the user moved it elsewhere', async () => {
    const { manager, opener, getHandle } = renderWithOpener();
    await userEvent.click(opener);

    const elsewhere = screen.getByRole('button', { name: 'Elsewhere' });
    elsewhere.focus();
    await act(async () => {
      await manager.closeWindow(getHandle().id);
    });
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(document.activeElement).toBe(elsewhere);
  });
});

describe('initial focus', () => {
  const AutoFocusForm = () => (
    <form>
      <input aria-label="Name" autoFocus />
    </form>
  );
  const registry = defineWebWindowRegistry({
    form: { component: AutoFocusForm, title: 'Form' },
    plain: { component: () => <p>plain body</p>, title: 'Plain' }
  });

  it('focuses a newly opened window frame', () => {
    const manager = createTestManager();
    render(<WebWindowHost manager={manager} />);
    open(manager, 'plain');

    expect(document.activeElement).toBe(screen.getByRole('dialog', { name: 'Plain' }));
  });

  it('keeps focus on an autoFocus element inside the new window', () => {
    const manager = createWebWindows({ registry, layout: { animation: false } });
    render(<WebWindowHost manager={manager} />);
    act(() => {
      manager.openWindow('form');
    });

    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Name' }));
  });
});
