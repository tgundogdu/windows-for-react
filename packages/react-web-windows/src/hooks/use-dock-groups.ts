import { createElement, useMemo, useRef, type ReactNode } from 'react';
import { useStore } from 'zustand';
import type { AnyWebWindowManager } from '../manager/types';
import type { WebWindowInstance } from '../types';

/** `'none'`: one item per window. `'key'`: one item per registry module. Or a custom group id. */
export type WebWindowDockGroupBy = 'none' | 'key' | ((window: WebWindowInstance) => string);

export type WebWindowDockGroup = {
  id: string;
  title: ReactNode;
  icon?: ReactNode;
  /**
   * In opening order. Moving or resizing a window doesn't refresh dock groups,
   * so `rect` here may be outdated; read geometry from the manager instead.
   */
  windows: WebWindowInstance[];
  /** Contains the active window. */
  isActive: boolean;
  /** Every window in the group is minimized. */
  isMinimized: boolean;
};

export type WebWindowDockGroupsOptions = { groupBy?: WebWindowDockGroupBy };

/** Docks don't show geometry, so a window that only moved or resized counts as unchanged. */
const isSameDockWindow = (a: WebWindowInstance, b: WebWindowInstance) =>
  a === b ||
  (a.id === b.id &&
    a.key === b.key &&
    a.view === b.view &&
    a.status === b.status &&
    a.config === b.config &&
    a.props === b.props);

/**
 * Open windows shown in the dock (`showInDock`), in opening order.
 * Keeps the previous array when only `rect`s changed.
 */
const useDockWindows = (manager: AnyWebWindowManager): WebWindowInstance[] => {
  const previousRef = useRef<WebWindowInstance[]>([]);
  return useStore(manager.store, (state) => {
    const next = Object.values(state.windows).filter(
      (window) => window.status === 'open' && window.config.showInDock
    );
    const previous = previousRef.current;
    const isUnchanged =
      next.length === previous.length && next.every((window, index) => isSameDockWindow(window, previous[index]));
    if (isUnchanged) return previous;
    previousRef.current = next;
    return next;
  });
};

export const buildWebWindowDockGroups = (
  manager: AnyWebWindowManager,
  windows: WebWindowInstance[],
  activeId: string | null,
  groupBy: WebWindowDockGroupBy
): WebWindowDockGroup[] => {
  const groups = new Map<string, WebWindowDockGroup>();

  for (const window of windows) {
    const groupId = groupBy === 'none' ? window.id : groupBy === 'key' ? window.key : groupBy(window);
    let group = groups.get(groupId);

    if (!group) {
      const entry = manager.getEntry(window.key);
      const isKeyGroup = groupBy === 'key';
      group = {
        id: groupId,
        title: groupBy === 'none' ? window.config.title : isKeyGroup ? (manager.getEntryText(window.key)?.title ?? groupId) : groupId,
        icon:
          isKeyGroup && entry?.icon ? createElement(entry.icon, { className: 'rww-icon' }) : window.config.icon,
        windows: [],
        isActive: false,
        isMinimized: true
      };
      // Map keeps insertion order: groups appear in the order their first window was opened.
      groups.set(groupId, group);
    }

    group.windows.push(window);
    group.isActive ||= window.id === activeId;
    group.isMinimized &&= window.view === 'minimized';
  }

  return [...groups.values()];
};

/** Open windows grouped for a dock. Use it to build a custom taskbar. */
export const useWebWindowDockGroups = (manager: AnyWebWindowManager, { groupBy = 'none' }: WebWindowDockGroupsOptions = {}) => {
  const windows = useDockWindows(manager);
  const activeId = useStore(manager.store, (state) => state.activeId);
  // Key groups show registry titles, which change with `refreshEntryTexts`.
  const entryTexts = useStore(manager.store, (state) => state.entryTexts);
  return useMemo(
    () => buildWebWindowDockGroups(manager, windows, activeId, groupBy),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- entryTexts is read through the manager
    [manager, windows, activeId, groupBy, entryTexts]
  );
};
