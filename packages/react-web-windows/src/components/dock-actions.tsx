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

export type WebWindowDockLabels = {
  /** Accessible name of the actions button. */
  windowActions: string;
  cascade: string;
  tile: string;
  closeAll: string;
  /** Close button of a window row in a group list. */
  closeWindow: string;
  /** Last row of a group list. */
  closeGroup: string;
};

export const WEB_WINDOW_DEFAULT_DOCK_LABELS: WebWindowDockLabels = {
  windowActions: 'Window actions',
  cascade: 'Cascade',
  tile: 'Tile',
  closeAll: 'Close all',
  closeWindow: 'Close',
  closeGroup: 'Close all'
};

/** Built-in actions (cascade, tile, close all). Combine them with your own: `[...defaultWebWindowDockActions(m), mine]`. */
export const defaultWebWindowDockActions = (manager: AnyWebWindowManager, labels: Partial<WebWindowDockLabels> = {}): WebWindowDockAction[] => {
  const text = { ...WEB_WINDOW_DEFAULT_DOCK_LABELS, ...labels };
  return [
    { id: 'cascade', label: text.cascade, icon: <CascadeIcon />, onSelect: () => manager.arrange('cascade') },
    { id: 'tile', label: text.tile, icon: <TileIcon />, onSelect: () => manager.arrange('tile') },
    { id: 'close-all', label: text.closeAll, icon: <CloseIcon />, tone: 'danger', onSelect: () => void manager.closeAll() }
  ];
};
