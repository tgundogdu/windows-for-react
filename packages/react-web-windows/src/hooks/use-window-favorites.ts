import { useMemo } from 'react';
import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import type { WebWindowHandle, WebWindowManager } from '../manager/types';
import type { WebWindowKey, WebWindowRegistry } from '../registry';
import type { WebWindowIcon, WebWindowManagerState, WebWindowOptions } from '../types';

export type WebWindowFavorite<K extends string = string> = {
  key: K;
  title: string;
  description?: string;
  category?: string;
  icon?: WebWindowIcon;
  /** Open windows of this key (closing ones excluded). */
  openCount: number;
  /**
   * Opens a window of this key, like `openByKey` (`maxInstances` focuses an open one instead).
   * Props are untyped here: favorites suit modules without required props.
   */
  open: (props?: Record<string, unknown>, options?: WebWindowOptions) => WebWindowHandle;
  /** Removes the key from the favorites. */
  remove: () => void;
};

const countOpenWindows = (state: WebWindowManagerState, key: string) =>
  state.order.filter((id) => state.windows[id].key === key && state.windows[id].status === 'open').length;

/** Favorite registry keys with their registry details, in favorite order. Re-renders only when the list or open counts change. */
export const useWebWindowFavorites = <R extends WebWindowRegistry>(manager: WebWindowManager<R>): WebWindowFavorite<WebWindowKey<R>>[] => {
  const keys = useStore(manager.store, (state) => state.favorites) as WebWindowKey<R>[];
  const openCounts = useStore(
    manager.store,
    useShallow((state) => state.favorites.map((key) => countOpenWindows(state, key)))
  );

  return useMemo(
    () =>
      keys.map((key, index) => {
        const { title, description, category, icon } = manager.registry[key];
        return {
          key,
          title,
          description,
          category,
          icon,
          openCount: openCounts[index] ?? 0,
          open: (props, options) => manager.openByKey(key, props, options),
          remove: () => manager.setFavorite(key, false)
        };
      }),
    [manager, keys, openCounts]
  );
};
