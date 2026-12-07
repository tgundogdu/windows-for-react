// Styles are not imported here; consumers import `styles.css` once (framework-agnostic plain CSS).

// Manager
export { createWebWindows } from './create-web-windows';
export type {
  AnyWebWindowManager,
  WebWindowCloseOptions,
  WebWindowFavoritesConfig,
  WebWindowHandle,
  WebWindowManager,
  WebWindowManagerConfig
} from './manager/types';

// Messages (built-in packs: `react-web-windows/locales/<code>`)
export type { WebWindowMessages, WebWindowMessagesInput } from './messages';

// Registry
export { defineWebWindowRegistry } from './registry';
export type {
  OpenWebWindowArgs,
  WebWindowComponentProps,
  WebWindowEntryText,
  WebWindowKey,
  WebWindowRegistry,
  WebWindowRegistryEntry
} from './registry';

// Layout
export { WEB_WINDOW_DEFAULT_LAYOUT } from './defaults';
export { getWebWindowAnchorPosition, webWindowPlacements } from './placement';

// Search
export { normalizeWebWindowSearchText, searchWebWindowRegistry } from './search';
export type {
  WebWindowSearchEntry,
  WebWindowSearchNormalize,
  WebWindowSearchOptions,
  WebWindowSearchResult
} from './search';

// Components
export { WebWindowHost } from './components/window-host';
export type { WebWindowHostProps } from './components/window-host';
export type { RenderWebWindowError, WebWindowClassNames } from './components/host-context';
export { defaultWebWindowDockActions } from './components/dock-actions';
export { WebWindowDock } from './components/window-dock';
export type {
  WebWindowDockAction,
  WebWindowDockAlign,
  WebWindowDockDisplay,
  WebWindowDockPosition,
  WebWindowDockProps
} from './components/window-dock';
export { WEB_WINDOW_NO_DRAG_CLASS, WebWindowDragHandle } from './components/window-drag-handle';

// Hooks
export { useWebWindow } from './hooks/use-window';
export type { WebWindowControls } from './hooks/use-window';
export { useWebWindowCloseGuard } from './hooks/use-before-close';
export { useWebWindowSearch } from './hooks/use-window-search';
export { useWebWindowMessages } from './hooks/use-window-messages';
export { useWebWindowFavorites } from './hooks/use-window-favorites';
export type { WebWindowFavorite } from './hooks/use-window-favorites';
export { buildWebWindowDockGroups, useWebWindowDockGroups } from './hooks/use-dock-groups';
export type { WebWindowDockGroup, WebWindowDockGroupBy, WebWindowDockGroupsOptions } from './hooks/use-dock-groups';

// Types (internal helpers such as resolved animation/opacity shapes are intentionally not exported)
export type {
  WebWindowAnchor,
  WebWindowAnimation,
  WebWindowAnimationPreset,
  WebWindowArrangeMode,
  WebWindowChrome,
  WebWindowChromeComponent,
  WebWindowChromeProps,
  WebWindowCloseGuard,
  WebWindowConfig,
  WebWindowDirection,
  WebWindowIcon,
  WebWindowInstance,
  WebWindowLayer,
  WebWindowLayout,
  WebWindowLayoutSnapshot,
  WebWindowManagerState,
  WebWindowOpacity,
  WebWindowOptions,
  WebWindowPlacement,
  WebWindowPlacementContext,
  WebWindowPoint,
  WebWindowRect,
  WebWindowSize,
  WebWindowSnapshot,
  WebWindowSnapshotOptions,
  WebWindowStatus,
  WebWindowUpdate,
  WebWindowView
} from './types';
