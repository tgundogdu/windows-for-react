import { useEffect, useId, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react';
import { useStore } from 'zustand';
import type { AnyWebWindowManager } from '../manager/types';
import { useWebWindowDockGroups, type WebWindowDockGroup, type WebWindowDockGroupBy } from '../hooks/use-dock-groups';
import { CloseIcon, LayoutIcon } from '../primitives/icons';
import { cx } from '../utils/cx';
import { handleMenuKeyDown, useHoverPopover } from '../hooks/use-hover-popover';
import { useWebWindowMessages } from '../hooks/use-window-messages';
import type { WebWindowMessages } from '../messages';
import type { WebWindowDirection } from '../types';
import { defaultWebWindowDockActions, type WebWindowDockAction } from './dock-actions';
import { DockPopover, type PopoverSide } from './dock-popover';

export type { WebWindowDockAction };

export type WebWindowDockPosition = 'bottom' | 'top' | 'left' | 'right';
export type WebWindowDockAlign = 'start' | 'center' | 'end';
export type WebWindowDockDisplay = 'label' | 'icon';

export type WebWindowDockProps = {
  manager: AnyWebWindowManager;
  /** Orientation and popover direction. Placing the dock on the screen is up to your layout. */
  position?: WebWindowDockPosition;
  align?: WebWindowDockAlign;
  groupBy?: WebWindowDockGroupBy;
  /** Default: `'icon'` for left/right, `'label'` otherwise. */
  display?: WebWindowDockDisplay;
  /** `true`: built-in actions, `false`: hidden, or your own list. */
  actions?: boolean | WebWindowDockAction[];
  className?: string;
  itemClassName?: string;
  /** Rendered when no window is open. */
  emptyText?: ReactNode;
};

/** Popovers open away from the dock's screen edge. */
const POPOVER_SIDE: Record<WebWindowDockPosition, PopoverSide> = { bottom: 'top', top: 'bottom', left: 'right', right: 'left' };

const getInitial = (title: ReactNode) => (typeof title === 'string' ? title.trim().charAt(0).toLocaleUpperCase() : '•');

type SharedItemProps = {
  manager: AnyWebWindowManager;
  side: PopoverSide;
  display: WebWindowDockDisplay;
  labels: WebWindowMessages['dock'];
  /** Popovers are portaled to `document.body`, so they get the dock's direction explicitly. */
  direction: WebWindowDirection;
  itemClassName?: string;
};

const DockGroupButton = ({
  group,
  manager,
  side,
  display,
  labels,
  direction,
  itemClassName
}: SharedItemProps & { group: WebWindowDockGroup }) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const { isOpen, close, toggle, hoverHandlers } = useHoverPopover(triggerRef, popoverRef);

  const { windows } = group;
  const isGroup = windows.length > 1;
  const showsTooltip = !isGroup && display === 'icon';
  const windowIdsKey = windows.map((window) => window.id).join('|');

  // Minimize/restore animations fly to this button.
  useEffect(() => {
    const element = triggerRef.current;
    if (!element) return;
    const unregisters = windowIdsKey.split('|').map((id) => manager.registerDockTarget(id, element));
    return () => unregisters.forEach((unregister) => unregister());
  }, [manager, windowIdsKey]);

  // Close the list when the group shrinks to a single window.
  useEffect(() => {
    if (!isGroup && !showsTooltip) close();
  }, [isGroup, showsTooltip, close]);

  const handleClick = () => {
    if (isGroup) return toggle();
    const [window] = windows;
    if (group.isActive) manager.minimizeWindow(window.id);
    else manager.focusWindow(window.id);
  };

  const selectWindow = (id: string) => {
    manager.focusWindow(id);
    close();
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (isGroup && (event.key === 'Enter' || event.key === ' ')) {
      event.preventDefault();
      toggle();
      requestAnimationFrame(() => popoverRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus());
    }
  };

  // A single window is closed from the item itself (label mode) or from its hover card (icon mode).
  // Windows with `closable: false` get no close button anywhere in the dock.
  const closableWindows = windows.filter((window) => window.config.closable);
  const isSingleClosable = !isGroup && closableWindows.length === 1;
  const showsInlineClose = isSingleClosable && display === 'label';
  const closeSingleWindow = () => {
    close();
    void manager.closeWindow(windows[0].id);
  };

  return (
    <>
      <div className="rww-dock-entry" data-closable={showsInlineClose || undefined}>
        <button
          ref={triggerRef}
          type="button"
          className={cx('rww-dock-item', itemClassName)}
          data-active={group.isActive || undefined}
          data-minimized={group.isMinimized || undefined}
          aria-label={display === 'icon' && typeof group.title === 'string' ? group.title : undefined}
          aria-haspopup={isGroup ? 'menu' : undefined}
          aria-expanded={isGroup ? isOpen : undefined}
          aria-controls={isGroup && isOpen ? menuId : undefined}
          onClick={handleClick}
          onKeyDown={handleTriggerKeyDown}
          {...(isGroup || showsTooltip ? hoverHandlers : {})}
        >
          {group.icon ?? <span className="rww-dock-initial">{getInitial(group.title)}</span>}
          {display === 'label' && <span className="rww-dock-item-title">{group.title}</span>}
          {isGroup && <span className="rww-dock-badge">{windows.length}</span>}
        </button>

        {showsInlineClose && (
          <button
            type="button"
            className="rww-dock-item-close"
            aria-label={labels.closeWindow}
            title={labels.closeWindow}
            onClick={closeSingleWindow}
          >
            <CloseIcon />
          </button>
        )}
      </div>

      {isOpen && showsTooltip && (
        <DockPopover
          dir={direction}
          anchorRef={triggerRef}
          popoverRef={popoverRef}
          side={side}
          zIndex={manager.layout.zIndex + 1}
          className="rww-tooltip"
          {...hoverHandlers}
        >
          <span className="rww-tooltip-title">{group.title}</span>
          {isSingleClosable && (
            <button
              type="button"
              className="rww-tooltip-close"
              aria-label={labels.closeWindow}
              title={labels.closeWindow}
              onClick={closeSingleWindow}
            >
              <CloseIcon />
            </button>
          )}
        </DockPopover>
      )}

      {isOpen && isGroup && (
        <DockPopover
          dir={direction}
          id={menuId}
          anchorRef={triggerRef}
          popoverRef={popoverRef}
          side={side}
          zIndex={manager.layout.zIndex + 1}
          role="menu"
          aria-label={typeof group.title === 'string' ? group.title : undefined}
          className="rww-menu"
          onKeyDown={(event) => handleMenuKeyDown(event, close, triggerRef)}
          {...hoverHandlers}
        >
          {windows.map((window) => (
            <div
              key={window.id}
              className="rww-menu-row"
              data-active={window.id === manager.store.getState().activeId || undefined}
              data-minimized={window.view === 'minimized' || undefined}
            >
              <button type="button" role="menuitem" className="rww-menu-item" onClick={() => selectWindow(window.id)}>
                {window.config.icon}
                <span className="rww-menu-item-label">{window.config.title}</span>
              </button>
              {window.config.closable && (
                <button
                  type="button"
                  className="rww-menu-close"
                  aria-label={labels.closeWindow}
                  title={labels.closeWindow}
                  onClick={() => manager.closeWindow(window.id)}
                >
                  <CloseIcon />
                </button>
              )}
            </div>
          ))}
          {closableWindows.length > 0 && (
            <>
              <div className="rww-menu-separator" role="separator" />
              <button
                type="button"
                role="menuitem"
                className="rww-menu-item"
                data-tone="danger"
                onClick={async () => {
                  close();
                  for (const window of closableWindows) await manager.closeWindow(window.id);
                }}
              >
                <CloseIcon />
                <span className="rww-menu-item-label">{labels.closeGroup}</span>
              </button>
            </>
          )}
        </DockPopover>
      )}
    </>
  );
};

const DockActionsButton = ({
  actions,
  manager,
  side,
  labels,
  direction,
  itemClassName
}: Omit<SharedItemProps, 'display'> & { actions: WebWindowDockAction[] }) => {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const { isOpen, close, toggle, hoverHandlers } = useHoverPopover(triggerRef, popoverRef);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={cx('rww-dock-item', 'rww-dock-actions', itemClassName)}
        aria-label={labels.windowActions}
        title={labels.windowActions}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggle();
            requestAnimationFrame(() => popoverRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus());
          }
        }}
        {...hoverHandlers}
      >
        <LayoutIcon />
      </button>

      {isOpen && (
        <DockPopover
          dir={direction}
          id={menuId}
          anchorRef={triggerRef}
          popoverRef={popoverRef}
          side={side}
          zIndex={manager.layout.zIndex + 1}
          role="menu"
          aria-label={labels.windowActions}
          className="rww-menu"
          onKeyDown={(event) => handleMenuKeyDown(event, close, triggerRef)}
          {...hoverHandlers}
        >
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              className="rww-menu-item"
              data-tone={action.tone}
              disabled={action.disabled}
              onClick={() => {
                close();
                action.onSelect();
              }}
            >
              {action.icon}
              <span className="rww-menu-item-label">{action.label}</span>
            </button>
          ))}
        </DockPopover>
      )}
    </>
  );
};

/**
 * Optional taskbar: groups windows, shows them as labels or icons, opens group lists and an actions menu.
 * For a fully custom taskbar use `useWebWindowDockGroups(manager, { groupBy })`.
 */
export const WebWindowDock = ({
  manager,
  position = 'bottom',
  align = 'start',
  groupBy = 'none',
  display,
  actions = true,
  className,
  itemClassName,
  emptyText
}: WebWindowDockProps) => {
  const groups = useWebWindowDockGroups(manager, { groupBy });
  // Subscribing here re-renders the dock (and rebuilds the default actions) after `setMessages`.
  const text = useWebWindowMessages(manager).dock;
  const direction = useStore(manager.store, (state) => state.direction);
  const side = POPOVER_SIDE[position];
  const isVertical = position === 'left' || position === 'right';
  const resolvedDisplay = display ?? (isVertical ? 'icon' : 'label');
  const actionList = actions === true ? defaultWebWindowDockActions(manager) : actions || [];

  return (
    <nav
      className={cx('rww-dock', className)}
      dir={direction}
      data-position={position}
      data-align={align}
      data-display={resolvedDisplay}
      data-orientation={isVertical ? 'vertical' : 'horizontal'}
    >
      <div className="rww-dock-track">
        {!groups.length && emptyText && <div className="rww-dock-empty">{emptyText}</div>}
        {groups.map((group) => (
          <DockGroupButton
            key={group.id}
            group={group}
            manager={manager}
            side={side}
            display={resolvedDisplay}
            labels={text}
            direction={direction}
            itemClassName={itemClassName}
          />
        ))}
        {groups.length > 0 && actionList.length > 0 && (
          <>
            <span className="rww-dock-separator" aria-hidden="true" />
            <DockActionsButton
              actions={actionList}
              manager={manager}
              side={side}
              labels={text}
              direction={direction}
              itemClassName={itemClassName}
            />
          </>
        )}
      </div>
    </nav>
  );
};
