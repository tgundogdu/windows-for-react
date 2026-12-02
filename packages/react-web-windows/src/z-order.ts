import type { WebWindowInstance, WebWindowLayer, WebWindowManagerState } from './types';

const LAYER_RANK: Record<WebWindowLayer, number> = { normal: 0, top: 1, modal: 2 };

/** Stable sort that keeps relative order inside each layer. */
export const sortByLayer = (order: string[], windows: Record<string, WebWindowInstance>): string[] =>
  order
    .map((id, index) => ({ id, index, rank: LAYER_RANK[windows[id].config.layer] }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ id }) => id);

/** Moves `id` to the top of its layer. */
export const bringToTop = (order: string[], id: string, windows: Record<string, WebWindowInstance>): string[] =>
  sortByLayer([...order.filter((orderId) => orderId !== id), id], windows);

/** Open (not closing) and not minimized. */
export const isInteractive = (window: WebWindowInstance): boolean =>
  window.status === 'open' && window.view !== 'minimized';

/** Topmost interactive window. */
export const findActiveId = (order: string[], windows: Record<string, WebWindowInstance>): string | null => {
  for (let index = order.length - 1; index >= 0; index--) {
    const id = order[index];
    if (isInteractive(windows[id])) return id;
  }
  return null;
};

/**
 * z-index inside the host layer (the layer creates its own stacking context).
 * Each window takes two slots so a backdrop can sit right below a modal.
 */
export const getZIndex = (state: WebWindowManagerState, id: string): number => state.order.indexOf(id) * 2 + 2;

/** Topmost visible modal window (closing modals included so the backdrop can fade out with them). */
export const findTopModalId = (state: WebWindowManagerState): string | null => {
  for (let index = state.order.length - 1; index >= 0; index--) {
    const window = state.windows[state.order[index]];
    if (window.config.layer === 'modal' && window.view !== 'minimized') return window.id;
  }
  return null;
};
