import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  WebWindowDock,
  defaultWebWindowDockActions,
  type WebWindowDockAction,
  type WebWindowDockProps
} from '../../src';
import { en } from '../../src/locales/en';
import { tr } from '../../src/locales/tr';
import { createTestManager } from '../support/fixtures';

type TestManager = ReturnType<typeof createTestManager>;

const renderDock = (manager: TestManager, props: Omit<WebWindowDockProps, 'manager'> = {}) =>
  render(<WebWindowDock manager={manager} {...props} />);

const open = (manager: TestManager, ...args: Parameters<TestManager['openByKey']>) => {
  let id = '';
  act(() => {
    id = manager.openByKey(...args).id;
  });
  return id;
};

/** Dock window buttons (excludes inline close buttons and the actions button). */
const getDockItems = () =>
  [...document.querySelectorAll<HTMLButtonElement>('.rww-dock-item')].filter(
    (button) => !button.classList.contains('rww-dock-actions')
  );

const getDockItem = (title: string) => {
  const item = getDockItems().find((button) => button.textContent?.includes(title) || button.getAttribute('aria-label') === title);
  if (!item) throw new Error(`No dock item for "${title}"`);
  return item;
};

describe('WebWindowDock rendering', () => {
  it('renders one item per open window shown in the dock', () => {
    const manager = createTestManager();
    renderDock(manager);
    open(manager, 'plain');
    open(manager, 'greeting', { name: 'Ada' });
    open(manager, 'dialog', { message: 'Hidden from dock' });
    open(manager, 'optional', {}, { showInDock: false });

    const items = getDockItems();
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('Plain');
    expect(items[1].textContent).toContain('Greeting');
  });

  it('removes the item when a window starts closing', async () => {
    const manager = createTestManager();
    renderDock(manager);
    const id = open(manager, 'plain', {}, { animation: 'fade' });
    expect(getDockItems()).toHaveLength(1);

    await act(async () => {
      await manager.closeWindow(id);
    });

    expect(manager.getWindow(id)?.status).toBe('closing');
    expect(getDockItems()).toHaveLength(0);
  });

  it('follows title updates', () => {
    const manager = createTestManager();
    renderDock(manager);
    const id = open(manager, 'plain');
    act(() => manager.updateWindow(id, { title: 'Renamed' }));
    expect(getDockItem('Renamed')).toBeTruthy();
  });

  it('shows emptyText and no actions button when no window is open', () => {
    const manager = createTestManager();
    renderDock(manager, { emptyText: 'No windows' });
    expect(screen.getByText('No windows')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Window actions' })).toBeNull();

    open(manager, 'plain');
    expect(screen.queryByText('No windows')).toBeNull();
    expect(screen.getByRole('button', { name: 'Window actions' })).toBeTruthy();
  });

  it('uses label display with an initial when the window has no icon', () => {
    const manager = createTestManager();
    renderDock(manager, { display: 'label' });
    open(manager, 'plain');

    const item = getDockItem('Plain');
    expect(item.querySelector('.rww-dock-item-title')?.textContent).toBe('Plain');
    expect(item.querySelector('.rww-dock-initial')?.textContent).toBe('P');
    expect(item.getAttribute('aria-label')).toBeNull();
  });

  it('uses icon display with the title as accessible name and no visible label', () => {
    const manager = createTestManager();
    renderDock(manager, { display: 'icon' });
    open(manager, 'plain');

    const item = screen.getByRole('button', { name: 'Plain' });
    expect(item.querySelector('.rww-dock-item-title')).toBeNull();
    // Single windows are closed from the hover card in icon mode, not inline.
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('renders the window icon instead of the initial', () => {
    const manager = createTestManager();
    renderDock(manager);
    open(manager, 'plain', {}, { icon: <span data-testid="custom-icon" /> });
    const item = getDockItem('Plain');
    expect(within(item).getByTestId('custom-icon')).toBeTruthy();
    expect(item.querySelector('.rww-dock-initial')).toBeNull();
  });

  it.each([
    ['bottom', 'label', 'horizontal'],
    ['top', 'label', 'horizontal'],
    ['left', 'icon', 'vertical'],
    ['right', 'icon', 'vertical']
  ] as const)('reflects position %s (default display %s, %s)', (position, display, orientation) => {
    const manager = createTestManager();
    renderDock(manager, { position });
    const nav = screen.getByRole('navigation');
    expect(nav.getAttribute('data-position')).toBe(position);
    expect(nav.getAttribute('data-display')).toBe(display);
    expect(nav.getAttribute('data-orientation')).toBe(orientation);
  });

  it('uses defaults bottom/start/label and reflects align', () => {
    const manager = createTestManager();
    const { rerender } = renderDock(manager);
    const nav = screen.getByRole('navigation');
    expect(nav.getAttribute('data-position')).toBe('bottom');
    expect(nav.getAttribute('data-align')).toBe('start');
    expect(nav.getAttribute('data-display')).toBe('label');

    rerender(<WebWindowDock manager={manager} align="end" />);
    expect(nav.getAttribute('data-align')).toBe('end');
  });

  it('applies className to the dock and itemClassName to every item', () => {
    const manager = createTestManager();
    renderDock(manager, { className: 'my-dock', itemClassName: 'my-item' });
    open(manager, 'plain');

    const nav = screen.getByRole('navigation');
    expect(nav.classList.contains('rww-dock')).toBe(true);
    expect(nav.classList.contains('my-dock')).toBe(true);
    expect(getDockItem('Plain').classList.contains('my-item')).toBe(true);
    expect(screen.getByRole('button', { name: 'Window actions' }).classList.contains('my-item')).toBe(true);
  });
});

describe('WebWindowDock item click', () => {
  it('focuses an inactive window, minimizes the active one and restores a minimized one', async () => {
    const manager = createTestManager();
    renderDock(manager);
    const first = open(manager, 'plain', {}, { title: 'First' });
    const second = open(manager, 'plain', {}, { title: 'Second' });
    expect(manager.store.getState().activeId).toBe(second);

    await userEvent.click(getDockItem('First'));
    expect(manager.store.getState().activeId).toBe(first);

    await userEvent.click(getDockItem('First'));
    expect(manager.getWindow(first)?.view).toBe('minimized');
    expect(manager.store.getState().activeId).toBe(second);

    await userEvent.click(getDockItem('First'));
    expect(manager.getWindow(first)?.view).toBe('normal');
    expect(manager.store.getState().activeId).toBe(first);
  });

  it('restores a minimized window to its previous maximized view', async () => {
    const manager = createTestManager();
    renderDock(manager);
    const id = open(manager, 'plain', {}, { view: 'maximized' });
    act(() => manager.minimizeWindow(id));

    await userEvent.click(getDockItem('Plain'));
    expect(manager.getWindow(id)?.view).toBe('maximized');
  });

  it('marks the active and minimized items with data attributes', () => {
    const manager = createTestManager();
    renderDock(manager);
    const first = open(manager, 'plain', {}, { title: 'First' });
    open(manager, 'plain', {}, { title: 'Second' });

    expect(getDockItem('Second').getAttribute('data-active')).toBe('true');
    expect(getDockItem('First').hasAttribute('data-active')).toBe(false);

    act(() => manager.minimizeWindow(first));
    expect(getDockItem('First').getAttribute('data-minimized')).toBe('true');
    expect(getDockItem('Second').hasAttribute('data-minimized')).toBe(false);
  });

  it('closes a closable single window from its inline close button', async () => {
    const manager = createTestManager();
    renderDock(manager);
    const id = open(manager, 'plain');

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(manager.isOpen(id)).toBe(false);
    expect(getDockItems()).toHaveLength(0);
  });

  it('renders no close button for a window with closable: false', () => {
    const manager = createTestManager();
    renderDock(manager);
    open(manager, 'plain', {}, { closable: false });
    expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
  });

  it('shows a hover card with a close button in icon mode', async () => {
    const manager = createTestManager();
    renderDock(manager, { display: 'icon' });
    const id = open(manager, 'plain');

    fireEvent.mouseEnter(screen.getByRole('button', { name: 'Plain' }));
    const closeButton = await screen.findByRole('button', { name: 'Close' });
    expect(document.querySelector('.rww-tooltip')?.textContent).toContain('Plain');

    await userEvent.click(closeButton);
    expect(manager.isOpen(id)).toBe(false);
  });
});

describe('WebWindowDock dock targets', () => {
  it('registers each item as the minimize target of its window', () => {
    const manager = createTestManager();
    const { unmount } = renderDock(manager);
    const id = open(manager, 'plain');

    expect(manager.getDockTarget(id)).toBe(getDockItem('Plain'));

    unmount();
    expect(manager.getDockTarget(id)).toBeNull();
  });

  it('registers the group button for every window of a group', () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    const first = open(manager, 'plain');
    const second = open(manager, 'plain');

    const item = getDockItem('Plain');
    expect(manager.getDockTarget(first)).toBe(item);
    expect(manager.getDockTarget(second)).toBe(item);
  });
});

describe('WebWindowDock grouping', () => {
  it("groupBy 'none' shows every window separately", () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'none' });
    open(manager, 'plain');
    open(manager, 'plain');
    expect(getDockItems()).toHaveLength(2);
  });

  it("groupBy 'key' shows one item per registry key with the entry title and a count badge", () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain', {}, { title: 'First' });
    open(manager, 'greeting', { name: 'Ada' });
    open(manager, 'plain', {}, { title: 'Second' });

    const items = getDockItems();
    expect(items).toHaveLength(2);
    const plainGroup = items[0];
    expect(plainGroup.querySelector('.rww-dock-item-title')?.textContent).toBe('Plain');
    expect(plainGroup.querySelector('.rww-dock-badge')?.textContent).toBe('2');
    expect(plainGroup.getAttribute('aria-haspopup')).toBe('menu');
    expect(plainGroup.getAttribute('aria-expanded')).toBe('false');
    // Single-window groups have no badge or popup.
    expect(items[1].querySelector('.rww-dock-badge')).toBeNull();
    expect(items[1].hasAttribute('aria-haspopup')).toBe(false);
  });

  it('groupBy function groups by the returned id and uses it as title', () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: (window) => (window.key === 'greeting' ? 'People' : 'Things') });
    open(manager, 'plain');
    open(manager, 'greeting', { name: 'Ada' });
    open(manager, 'optional');

    const items = getDockItems();
    expect(items).toHaveLength(2);
    expect(items[0].textContent).toContain('Things');
    expect(items[0].querySelector('.rww-dock-badge')?.textContent).toBe('2');
    expect(items[1].textContent).toContain('People');
  });

  it('opens the group list on click and focuses the chosen window', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    const first = open(manager, 'plain', {}, { title: 'First' });
    open(manager, 'plain', {}, { title: 'Second' });

    const trigger = getDockItem('Plain');
    // A click on a group toggles the list; it never minimizes/focuses by itself.
    await userEvent.click(trigger);
    const menu = screen.getByRole('menu', { name: 'Plain' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(menu.id);

    const items = within(menu).getAllByRole('menuitem');
    expect(items.map((item) => item.textContent)).toEqual(['First', 'Second', 'Close all']);
    expect(document.querySelector('.rww-menu-row[data-active]')?.textContent).toContain('Second');

    await userEvent.click(within(menu).getByRole('menuitem', { name: 'First' }));
    expect(manager.store.getState().activeId).toBe(first);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('toggles the group list closed on a second click', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain');
    open(manager, 'plain');

    await userEvent.click(getDockItem('Plain'));
    expect(screen.getByRole('menu')).toBeTruthy();
    await userEvent.click(getDockItem('Plain'));
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('opens the group list on hover and closes it after leaving', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain');
    open(manager, 'plain');

    const trigger = getDockItem('Plain');
    fireEvent.mouseEnter(trigger);
    expect(await screen.findByRole('menu')).toBeTruthy();

    fireEvent.mouseLeave(trigger);
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
  });

  it('closes the group list on pointer down outside', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain');
    open(manager, 'plain');

    await userEvent.click(getDockItem('Plain'));
    expect(screen.getByRole('menu')).toBeTruthy();
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('supports keyboard: Enter opens and focuses the first item, arrows move, Escape returns focus', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain', {}, { title: 'First' });
    open(manager, 'plain', {}, { title: 'Second' });

    const trigger = getDockItem('Plain');
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const menu = screen.getByRole('menu');
    await waitFor(() => expect(document.activeElement?.textContent).toBe('First'));

    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement?.textContent).toBe('Second');
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement?.textContent).toBe('First');
    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement?.textContent).toBe('Close all');

    fireEvent.keyDown(menu, { key: 'Escape' });
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('closes a window from its row and closes the list when the group shrinks to one', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    const first = open(manager, 'plain', {}, { title: 'First' });
    const second = open(manager, 'plain', {}, { title: 'Second' });

    await userEvent.click(getDockItem('Plain'));
    const menu = screen.getByRole('menu');
    const firstRow = within(menu).getByRole('menuitem', { name: 'First' }).closest('.rww-menu-row') as HTMLElement;
    await userEvent.click(within(firstRow).getByRole('button', { name: 'Close' }));

    expect(manager.isOpen(first)).toBe(false);
    expect(manager.isOpen(second)).toBe(true);
    expect(screen.queryByRole('menu')).toBeNull();
    // A key group keeps the entry title even with a single window left.
    expect(getDockItem('Plain').querySelector('.rww-dock-badge')).toBeNull();
  });

  it('closes every closable window of the group from "Close all" and skips closable: false', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    const first = open(manager, 'plain', {}, { title: 'First' });
    const locked = open(manager, 'plain', {}, { title: 'Locked', closable: false });
    const third = open(manager, 'plain', {}, { title: 'Third' });
    const other = open(manager, 'greeting', { name: 'Ada' });

    await userEvent.click(getDockItem('Plain'));
    const menu = screen.getByRole('menu');
    const lockedRow = within(menu).getByRole('menuitem', { name: 'Locked' }).closest('.rww-menu-row') as HTMLElement;
    expect(within(lockedRow).queryByRole('button', { name: 'Close' })).toBeNull();

    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Close all' }));
    await waitFor(() => expect(manager.isOpen(third)).toBe(false));
    expect(manager.isOpen(first)).toBe(false);
    expect(manager.isOpen(locked)).toBe(true);
    expect(manager.isOpen(other)).toBe(true);
  });

  it('hides "Close all" in a group without closable windows', async () => {
    const manager = createTestManager();
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain', {}, { closable: false });
    open(manager, 'plain', {}, { closable: false });

    await userEvent.click(getDockItem('Plain'));
    const menu = screen.getByRole('menu');
    expect(within(menu).queryByRole('menuitem', { name: 'Close all' })).toBeNull();
    expect(within(menu).queryByRole('separator')).toBeNull();
  });
});

describe('WebWindowDock actions menu', () => {
  it('renders built-in actions: cascade, tile and close all', async () => {
    const manager = createTestManager();
    renderDock(manager);
    open(manager, 'plain');
    const arrange = vi.spyOn(manager, 'arrange');

    const trigger = screen.getByRole('button', { name: 'Window actions' });
    await userEvent.click(trigger);
    const menu = screen.getByRole('menu', { name: 'Window actions' });
    expect(within(menu).getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Cascade', 'Tile', 'Close all']);

    await userEvent.click(within(menu).getByRole('menuitem', { name: 'Cascade' }));
    expect(arrange).toHaveBeenCalledWith('cascade');
    expect(screen.queryByRole('menu')).toBeNull();

    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('menuitem', { name: 'Tile' }));
    expect(arrange).toHaveBeenCalledWith('tile');
  });

  it('closes every closable window from "Close all"', async () => {
    const manager = createTestManager();
    renderDock(manager);
    const first = open(manager, 'plain');
    const locked = open(manager, 'plain', {}, { closable: false });

    await userEvent.click(screen.getByRole('button', { name: 'Window actions' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Close all' }));

    await waitFor(() => expect(manager.isOpen(first)).toBe(false));
    expect(manager.isOpen(locked)).toBe(true);
  });

  it('renders custom actions and calls onSelect; disabled actions are not selectable', async () => {
    const manager = createTestManager();
    const onRefresh = vi.fn();
    const onDisabled = vi.fn();
    const actions: WebWindowDockAction[] = [
      { id: 'refresh', label: 'Refresh', onSelect: onRefresh },
      { id: 'disabled', label: 'Unavailable', onSelect: onDisabled, disabled: true, tone: 'danger' }
    ];
    renderDock(manager, { actions });
    open(manager, 'plain');

    await userEvent.click(screen.getByRole('button', { name: 'Window actions' }));
    const disabled = screen.getByRole('menuitem', { name: 'Unavailable' }) as HTMLButtonElement;
    expect(disabled.disabled).toBe(true);
    expect(disabled.getAttribute('data-tone')).toBe('danger');
    expect(screen.queryByRole('menuitem', { name: 'Cascade' })).toBeNull();

    await userEvent.click(disabled);
    expect(onDisabled).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('menuitem', { name: 'Refresh' }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('combines defaultWebWindowDockActions with custom actions', async () => {
    const manager = createTestManager({ messages: { dock: { tile: 'Grid' } } });
    const mine: WebWindowDockAction = { id: 'mine', label: 'Mine', onSelect: vi.fn() };
    renderDock(manager, { actions: [...defaultWebWindowDockActions(manager), mine] });
    open(manager, 'plain');

    await userEvent.click(screen.getByRole('button', { name: 'Window actions' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Cascade', 'Grid', 'Close all', 'Mine']);
  });

  it('hides the actions button with actions={false} or an empty list', () => {
    const manager = createTestManager();
    const { rerender } = renderDock(manager, { actions: false });
    open(manager, 'plain');
    expect(screen.queryByRole('button', { name: 'Window actions' })).toBeNull();

    rerender(<WebWindowDock manager={manager} actions={[]} />);
    expect(screen.queryByRole('button', { name: 'Window actions' })).toBeNull();
  });
});

describe('defaultWebWindowDockActions', () => {
  it('returns cascade, tile and close-all with default labels', () => {
    const manager = createTestManager();
    const actions = defaultWebWindowDockActions(manager);
    expect(actions.map(({ id, label, tone }) => ({ id, label, tone }))).toEqual([
      { id: 'cascade', label: 'Cascade', tone: undefined },
      { id: 'tile', label: 'Tile', tone: undefined },
      { id: 'close-all', label: 'Close all', tone: 'danger' }
    ]);
  });

  it('calls the manager from onSelect', () => {
    const manager = createTestManager({ messages: { dock: { cascade: 'Kaskad' } } });
    const arrange = vi.spyOn(manager, 'arrange');
    const closeAll = vi.spyOn(manager, 'closeAll');
    const [cascade, tile, closeAllAction] = defaultWebWindowDockActions(manager);

    expect(cascade.label).toBe('Kaskad');
    cascade.onSelect();
    tile.onSelect();
    closeAllAction.onSelect();
    expect(arrange.mock.calls).toEqual([['cascade'], ['tile']]);
    expect(closeAll).toHaveBeenCalledTimes(1);
  });
});

describe('WebWindowDock messages', () => {
  it('has the documented English defaults', () => {
    expect(en.dock).toEqual({
      windowActions: 'Window actions',
      cascade: 'Cascade',
      tile: 'Tile',
      closeAll: 'Close all',
      closeWindow: 'Close',
      closeGroup: 'Close all'
    });
  });

  it('uses the manager messages, keeping English for the missing ones', async () => {
    const manager = createTestManager({
      messages: { dock: { windowActions: 'Pencere işlemleri', cascade: 'Basamakla', closeWindow: 'Kapat', closeGroup: 'Grubu kapat' } }
    });
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain');
    open(manager, 'plain');
    open(manager, 'greeting', { name: 'Ada' });

    // Inline close of the single-window group.
    expect(screen.getByRole('button', { name: 'Kapat' })).toBeTruthy();

    await userEvent.click(screen.getByRole('button', { name: 'Pencere işlemleri' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Basamakla', 'Tile', 'Close all']);
    fireEvent.pointerDown(document.body);

    await userEvent.click(getDockItem('Plain'));
    const menu = screen.getByRole('menu');
    expect(within(menu).getAllByRole('button', { name: 'Kapat' })).toHaveLength(2);
    expect(within(menu).getByRole('menuitem', { name: 'Grubu kapat' })).toBeTruthy();
  });
});

describe('WebWindowDock language switch', () => {
  it('re-renders with setMessages, including the built-in actions', async () => {
    const manager = createTestManager();
    renderDock(manager);
    open(manager, 'plain');
    expect(screen.getByRole('button', { name: 'Window actions' })).toBeTruthy();

    act(() => manager.setMessages(tr));
    await userEvent.click(screen.getByRole('button', { name: tr.dock.windowActions }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual([
      tr.dock.cascade,
      tr.dock.tile,
      tr.dock.closeAll
    ]);
  });

  it('shows translated registry titles in key groups after refreshEntryTexts', () => {
    let language = 'en';
    const manager = createTestManager({
      getEntryText: (key, entry) => (language === 'tr' && key === 'plain' ? { title: 'Sade' } : { title: entry.title })
    });
    renderDock(manager, { groupBy: 'key' });
    open(manager, 'plain', {}, { title: 'Own title' });
    expect(getDockItem('Plain')).toBeTruthy();

    language = 'tr';
    act(() => manager.refreshEntryTexts());
    expect(getDockItem('Sade')).toBeTruthy();
  });
});
