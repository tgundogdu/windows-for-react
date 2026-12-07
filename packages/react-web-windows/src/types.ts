import type { ComponentType, ReactNode } from 'react';
import type { WebWindowMessages } from './messages';
import type { WebWindowEntryText } from './registry';

export type WebWindowView = 'normal' | 'maximized' | 'minimized';

/** Stacking layer. Higher layers always render above lower ones. */
export type WebWindowLayer = 'normal' | 'top' | 'modal';

/** `'closing'` windows play their exit animation and are removed afterwards. */
export type WebWindowStatus = 'open' | 'closing';

/** Text direction of the window layer and dock. Window coordinates (`x`) always count from the left edge. */
export type WebWindowDirection = 'ltr' | 'rtl';

export type WebWindowPoint = { x: number; y: number };
export type WebWindowSize = { width: number; height: number };
export type WebWindowRect = WebWindowPoint & WebWindowSize;

export type WebWindowCloseGuard = () => boolean | Promise<boolean>;

/** One of 9 fixed positions inside the host area. */
export type WebWindowAnchor =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'center-left'
  | 'center'
  | 'center-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type WebWindowAnimationPreset = 'fade' | 'zoom' | 'slide-up' | 'pop' | 'flip-x' | 'none';

/** A preset for both directions, `false` to disable, or separate enter/exit presets. */
export type WebWindowAnimation =
  | WebWindowAnimationPreset
  | false
  | { enter?: WebWindowAnimationPreset; exit?: WebWindowAnimationPreset; duration?: number };

/** A single value for every state, or per-state values. */
export type WebWindowOpacity = number | { active?: number; inactive?: number; dragging?: number };

/** Props every chrome component receives. The chrome decides where `children` (the content) goes. */
export type WebWindowChromeProps = {
  window: {
    id: string;
    key: string;
    title: ReactNode;
    /** Put this on the title element so the window is labelled for assistive technologies. */
    titleId: string;
    icon?: ReactNode;
    view: WebWindowView;
    isActive: boolean;
    layer: WebWindowLayer;
  };
  controls: {
    close: () => void;
    minimize: () => void;
    toggleMaximize: () => void;
    canClose: boolean;
    canMinimize: boolean;
    canMaximize: boolean;
    /** The window's registry key is a favorite. */
    isFavorite: boolean;
    toggleFavorite: () => void;
    /** Show a favorite (star) button: the window was opened with `favoritable: true`. */
    canFavorite: boolean;
  };
  /** Spread onto the drag area. Dragging is disabled automatically while maximized or not draggable. */
  dragHandleProps: { className?: string; onDoubleClick?: () => void };
  /** The manager's current texts (`createWebWindows({ messages })`, `setMessages`). */
  messages: WebWindowMessages;
  /** Window content (wrapped in an error boundary and Suspense). */
  children: ReactNode;
};

export type WebWindowChromeComponent = ComponentType<WebWindowChromeProps>;

/** `'default'`: built-in title bar. `'none'`: content only. Or your own chrome component. */
export type WebWindowChrome = 'default' | 'none' | WebWindowChromeComponent;

/**
 * Input: options passed to `openWindow` (or registry/manager `defaults`). Every field is optional.
 * The manager resolves them into a `WebWindowConfig`.
 */
export type WebWindowOptions = {
  /** Fixed id. When omitted, a unique id is generated. */
  id?: string;
  /** What to do when a window with the same `id` is already open. Default: `'focus'`. */
  ifExists?: 'focus' | 'update';

  title?: ReactNode;
  icon?: ReactNode;

  x?: number;
  y?: number;
  width?: number;
  height?: number;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;
  /** Overrides the manager layout placement for this window (e.g. `'center'` for dialogs). */
  placement?: BuiltInPlacement | WebWindowPlacement;
  /**
   * Locks the window to one of 9 positions, also when the host resizes. Overrides `placement`/`x`/`y`.
   * Dragging is disabled by default; with `draggable: true`, dragging releases the anchor.
   */
  anchor?: WebWindowAnchor;
  /** Locks the content area's width/height ratio. `true` keeps the initial ratio. */
  aspectRatio?: number | boolean;
  opacity?: WebWindowOpacity;
  /** Enter/exit animation. Falls back to `layout.animation`. */
  animation?: WebWindowAnimation;

  view?: Exclude<WebWindowView, 'minimized'>;
  /** Renders a backdrop and blocks windows below. */
  modal?: boolean;
  /** Keeps the window above normal windows. */
  alwaysOnTop?: boolean;

  draggable?: boolean;
  resizable?: boolean;
  /**
   * `false`: the user can't close the window from any UI (title bar, dock, Escape, backdrop, "close all").
   * It closes only from code: `useWebWindow().close()`, `handle.close()`, `closeWindow(id)`.
   */
  closable?: boolean;
  /** Default: `true` unless the window is modal or hidden from the dock (it couldn't be restored by the user). */
  minimizable?: boolean;
  maximizable?: boolean;
  /** Shows a star button in the default title bar that adds/removes the window's registry key to/from the favorites. Default: `false`. */
  favoritable?: boolean;
  /** `false`: the window never appears in `WebWindowDock` / `useWebWindowDockGroups`. Default: `true`. */
  showInDock?: boolean;
  closeOnEscape?: boolean;
  closeOnBackdropClick?: boolean;

  chrome?: WebWindowChrome;
  className?: string;

  /** Return `false` to cancel closing. */
  beforeClose?: WebWindowCloseGuard;
  onClose?: (result: unknown) => void;
};

export type ResolvedAnimation = {
  enter: WebWindowAnimationPreset;
  exit: WebWindowAnimationPreset;
  /** Overrides preset durations when set. */
  duration?: number;
};

export type ResolvedOpacity = { active: number; inactive: number; dragging: number };

/**
 * Resolved: the `WebWindowOptions` of an open window with every default filled in (non-geometric part).
 * Read it from `getWindow(id).config`.
 */
export type WebWindowConfig = {
  title: ReactNode;
  icon?: ReactNode;
  minWidth: number;
  minHeight: number;
  maxWidth?: number;
  maxHeight?: number;
  layer: WebWindowLayer;
  anchor: WebWindowAnchor | null;
  /** `true`: ratio is measured from the initial content size. */
  aspectRatio: number | true | null;
  opacity: ResolvedOpacity;
  animation: ResolvedAnimation;
  draggable: boolean;
  resizable: boolean;
  closable: boolean;
  minimizable: boolean;
  showInDock: boolean;
  maximizable: boolean;
  favoritable: boolean;
  closeOnEscape: boolean;
  closeOnBackdropClick: boolean;
  chrome: WebWindowChrome;
  className?: string;
};

export type WebWindowInstance = {
  id: string;
  key: string;
  props: Record<string, unknown>;
  config: WebWindowConfig;
  /** Geometry in normal view. Kept while maximized/minimized so restore is lossless. */
  rect: WebWindowRect;
  view: WebWindowView;
  /** View to return to when restoring from minimized. */
  restoreView: Exclude<WebWindowView, 'minimized'>;
  status: WebWindowStatus;
};

export type WebWindowUpdate = Partial<WebWindowRect> &
  Partial<Pick<WebWindowConfig, 'title' | 'icon' | 'className' | 'chrome' | 'closable' | 'showInDock'>> & {
    /** `null` releases the anchor. */
    anchor?: WebWindowAnchor | null;
    aspectRatio?: number | boolean;
    opacity?: WebWindowOpacity;
  };

export type WebWindowManagerState = {
  windows: Record<string, WebWindowInstance>;
  /** Window ids from bottom to top (within layers). */
  order: string[];
  activeId: string | null;
  /** Size of the host area windows live in. */
  bounds: WebWindowSize;
  /** Favorite registry keys, in the order they were added. */
  favorites: string[];
  /** Texts the package renders (`setMessages`). */
  messages: WebWindowMessages;
  /** Title, description and keywords of every registry key (`getEntryText`, `refreshEntryTexts`). */
  entryTexts: Record<string, WebWindowEntryText>;
  /** Direction of the window layer and dock (`setDirection`). */
  direction: WebWindowDirection;
};

export type WebWindowPlacementContext = {
  size: WebWindowSize;
  bounds: WebWindowSize;
  gap: number;
  cascadeOffset: number;
  /** Visible windows from bottom to top. */
  windows: WebWindowInstance[];
  /** The manager's direction. Built-in strategies mirror their result in `'rtl'`. Default: `'ltr'`. */
  direction?: WebWindowDirection;
};

export type WebWindowPlacement = (context: WebWindowPlacementContext) => WebWindowPoint;

export type BuiltInPlacement = 'center' | 'cascade' | 'smart';

export type WebWindowLayout = {
  placement: BuiltInPlacement | WebWindowPlacement;
  /** Minimum distance between windows and the host edges. */
  gap: number;
  /** Step used by the cascade strategy. */
  cascadeOffset: number;
  /** z-index of the window layer. Windows stack inside it, so app overlays above this value stay on top. */
  zIndex: number;
  /** Default enter/exit animation. */
  animation: WebWindowAnimation;
};

export type WebWindowArrangeMode = 'cascade' | 'tile';

export type WebWindowIcon = ComponentType<{ className?: string }>;

/** Options that survive JSON serialization; restored windows get the rest from registry/manager defaults. */
export type WebWindowSnapshotOptions = Partial<
  Pick<
    WebWindowOptions,
    | 'minWidth'
    | 'minHeight'
    | 'maxWidth'
    | 'maxHeight'
    | 'anchor'
    | 'aspectRatio'
    | 'opacity'
    | 'animation'
    | 'modal'
    | 'alwaysOnTop'
    | 'draggable'
    | 'resizable'
    | 'closable'
    | 'minimizable'
    | 'showInDock'
    | 'maximizable'
    | 'favoritable'
    | 'closeOnEscape'
    | 'closeOnBackdropClick'
    | 'className'
  >
> & { title?: string; chrome?: 'default' | 'none' };

export type WebWindowSnapshot = {
  id: string;
  key: string;
  props: Record<string, unknown>;
  rect: WebWindowRect;
  view: WebWindowView;
  restoreView: Exclude<WebWindowView, 'minimized'>;
  options: WebWindowSnapshotOptions;
};

/** JSON-serializable picture of all open windows. Windows are ordered bottom to top. */
export type WebWindowLayoutSnapshot = {
  version: 1;
  bounds: WebWindowSize;
  activeId: string | null;
  windows: WebWindowSnapshot[];
};
