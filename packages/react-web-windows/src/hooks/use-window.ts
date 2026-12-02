import { useMemo } from 'react';
import { useStore } from 'zustand';
import { useWindowContext } from '../context';
import type { WebWindowUpdate, WebWindowView } from '../types';

export type WebWindowControls<TResult> = {
  id: string;
  view: WebWindowView;
  isActive: boolean;
  /** The window's registry key is a favorite. */
  isFavorite: boolean;
  /** Adds/removes the window's registry key to/from the favorites. */
  toggleFavorite: () => void;
  close: (result?: TResult) => Promise<boolean>;
  focus: () => void;
  minimize: () => void;
  maximize: () => void;
  restore: () => void;
  toggleMaximize: () => void;
  update: (patch: WebWindowUpdate) => void;
  setTitle: (title: WebWindowUpdate['title']) => void;
};

/** Controls the window the calling component is rendered in. */
export const useWebWindow = <TResult = unknown>(): WebWindowControls<TResult> => {
  const { id, manager } = useWindowContext('useWebWindow');
  const view = useStore(manager.store, (state) => state.windows[id]?.view ?? 'normal');
  const isActive = useStore(manager.store, (state) => state.activeId === id);
  const key = useStore(manager.store, (state) => state.windows[id]?.key);
  const isFavorite = useStore(manager.store, (state) => key !== undefined && state.favorites.includes(key));

  const actions = useMemo(
    () => ({
      close: (result?: TResult) => manager.closeWindow(id, result),
      focus: () => manager.focusWindow(id),
      minimize: () => manager.minimizeWindow(id),
      maximize: () => manager.maximizeWindow(id),
      restore: () => manager.restoreWindow(id),
      toggleMaximize: () => manager.toggleMaximize(id),
      update: (patch: WebWindowUpdate) => manager.updateWindow(id, patch),
      setTitle: (title: WebWindowUpdate['title']) => manager.updateWindow(id, { title }),
      toggleFavorite: () => {
        if (key !== undefined) manager.toggleFavorite(key);
      }
    }),
    [id, manager, key]
  );

  return { id, view, isActive, isFavorite, ...actions };
};
