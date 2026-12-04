import type { ReactNode } from 'react';
import type { AnyWebWindowManager } from '../manager/types';
import { CascadeIcon, CloseIcon, TileIcon } from '../primitives/icons';

export type WebWindowDockAction = {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger';
};

/**
 * Built-in actions (cascade, tile, close all), labelled with the manager's current messages.
 * Combine them with your own: `[...defaultWebWindowDockActions(m), mine]`. In a custom dock, read
 * `useWebWindowMessages(m)` in the same component so the labels follow `setMessages`.
 */
export const defaultWebWindowDockActions = (manager: AnyWebWindowManager): WebWindowDockAction[] => {
  const { dock } = manager.getMessages();
  return [
    { id: 'cascade', label: dock.cascade, icon: <CascadeIcon />, onSelect: () => manager.arrange('cascade') },
    { id: 'tile', label: dock.tile, icon: <TileIcon />, onSelect: () => manager.arrange('tile') },
    { id: 'close-all', label: dock.closeAll, icon: <CloseIcon />, tone: 'danger', onSelect: () => void manager.closeAll() }
  ];
};
