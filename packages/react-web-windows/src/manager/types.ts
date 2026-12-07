import type { StoreApi } from 'zustand/vanilla';
import type { WebWindowMessages, WebWindowMessagesInput } from '../messages';
import type {
  OpenWebWindowArgs,
  WebWindowComponentProps,
  WebWindowEntryText,
  WebWindowKey,
  WebWindowRegistry,
  WebWindowRegistryEntry
} from '../registry';
import type { WebWindowSearchEntry } from '../search';
import type {
  WebWindowArrangeMode,
  WebWindowCloseGuard,
  WebWindowDirection,
  WebWindowInstance,
  WebWindowLayout,
  WebWindowLayoutSnapshot,
  WebWindowManagerState,
  WebWindowOptions,
  WebWindowSize,
  WebWindowSnapshotOptions,
  WebWindowUpdate
} from '../types';

export type WebWindowManagerConfig<R extends WebWindowRegistry> = {
  registry: R;
  /** Partial layout; missing fields fall back to the default layout. */
  layout?: Partial<WebWindowLayout>;
  /** Default options applied to every window (registry `defaults` and call options override them). */
  defaults?: Omit<WebWindowOptions, 'id' | 'ifExists'>;
  /** Called when `maxInstances` is reached. The most recent window of that key is focused instead. */
  onLimitExceeded?: (info: { key: WebWindowKey<R>; maxInstances: number; focusedId: string }) => void;
  /** Favorite registry keys. Storing them (localStorage, server…) is up to the app. */
  favorites?: WebWindowFavoritesConfig<R>;
  /**
   * Texts the package renders: a built-in pack (`react-web-windows/locales/tr`) or your own.
   * Missing texts fall back to English. Change them later with `setMessages`.
   */
  messages?: WebWindowMessagesInput;
  /**
   * Translates registry texts (title, description, keywords), e.g. with your i18n library's `t`.
   * Returned fields override the entry's own; omitted ones keep them. Call `refreshEntryTexts()`
   * after the language changes.
   */
  getEntryText?: (key: WebWindowKey<R>, entry: R[WebWindowKey<R>]) => Partial<WebWindowEntryText>;
  /**
   * `'rtl'` for right-to-left languages: the window layer and dock get `dir="rtl"` (title bar and dock mirror),
   * built-in placements and `arrange` start from the right. Change it later with `setDirection`. Default: `'ltr'`.
   */
  direction?: WebWindowDirection;
};

export type WebWindowFavoritesConfig<R extends WebWindowRegistry> = {
  /**
   * Stored favorites to start with. Unknown keys (e.g. removed from the registry) and duplicates are dropped.
   * When omitted, registry entries with `favorite: true` are the favorites.
   */
  initial?: readonly string[];
  /** Called with the new list after every change (not for the initial value). */
  onChange?: (keys: WebWindowKey<R>[]) => void;
};

export type WebWindowHandle = {
  id: string;
  /** Resolves with the value passed to `close(result)` once the window is closed. */
  result: Promise<unknown>;
  close: (result?: unknown) => Promise<boolean>;
  focus: () => void;
  minimize: () => void;
  maximize: () => void;
  restore: () => void;
  update: (patch: WebWindowUpdate) => void;
};

export type WebWindowCloseOptions = { force?: boolean };

export type WebWindowManager<R extends WebWindowRegistry = WebWindowRegistry> = {
  registry: R;
  layout: WebWindowLayout;
  store: StoreApi<WebWindowManagerState>;

  // Method syntax (bivariant params) keeps WebWindowManager<SpecificRegistry> assignable to AnyWebWindowManager.
  openWindow<K extends WebWindowKey<R>>(key: K, ...args: OpenWebWindowArgs<WebWindowComponentProps<R, K>>): WebWindowHandle;
  /** Untyped variant for dynamic keys (search results, routes, persisted layouts). */
  openByKey(key: WebWindowKey<R>, props?: Record<string, unknown>, options?: WebWindowOptions): WebWindowHandle;
  closeWindow: (id: string, result?: unknown, options?: WebWindowCloseOptions) => Promise<boolean>;
  closeAll: (options?: WebWindowCloseOptions) => Promise<void>;

  focusWindow: (id: string) => void;
  minimizeWindow: (id: string) => void;
  maximizeWindow: (id: string) => void;
  restoreWindow: (id: string) => void;
  toggleMaximize: (id: string) => void;
  updateWindow: (id: string, patch: WebWindowUpdate) => void;
  setWindowProps: (id: string, props: Record<string, unknown>) => void;
  arrange: (mode: WebWindowArrangeMode) => void;

  getWindow: (id: string) => WebWindowInstance | undefined;
  /** Registry entry of an open window's key (keys of window instances are plain strings). */
  getEntry: (key: string) => WebWindowRegistryEntry | undefined;
  getHandle: (id: string) => WebWindowHandle | null;
  isOpen: (id: string) => boolean;
  getSearchableEntries: () => WebWindowSearchEntry<WebWindowKey<R>>[];
  /** Current title, description and keywords of a registry key (after `getEntryText`). */
  getEntryText: (key: string) => WebWindowEntryText | undefined;
  /**
   * Calls `getEntryText` again for every key (after a language change). Open windows show the new
   * title unless they got their own (`title` option, `setTitle`); dock, favorites and search update too.
   */
  refreshEntryTexts: () => void;

  getMessages: () => WebWindowMessages;
  /** Replaces the texts the package renders; missing ones fall back to English (not to the previous messages). */
  setMessages: (messages: WebWindowMessagesInput) => void;

  getDirection: () => WebWindowDirection;
  /** Switches the direction; open windows keep their place, new windows and `arrange` follow it. */
  setDirection: (direction: WebWindowDirection) => void;

  /** Favorite registry keys, in the order they were added. */
  getFavorites(): WebWindowKey<R>[];
  isFavorite(key: WebWindowKey<R>): boolean;
  /** Adds the key to the end of the favorites or removes it. Unknown keys are ignored. */
  setFavorite(key: WebWindowKey<R>, isFavorite: boolean): void;
  toggleFavorite(key: WebWindowKey<R>): void;
  /** Replaces the whole list (e.g. after reordering). Unknown and duplicate keys are dropped. */
  setFavorites(keys: readonly WebWindowKey<R>[]): void;

  /** JSON-serializable picture of the open windows (see `restoreLayout`). */
  getLayoutSnapshot: () => WebWindowLayoutSnapshot;
  /** Opens the windows of a snapshot. Already open ids and unknown keys are skipped. */
  restoreLayout: (snapshot: WebWindowLayoutSnapshot) => void;

  /** Lets window content veto closing (see `useWebWindowCloseGuard`). Returns an unregister function. */
  registerCloseGuard: (id: string, guard: WebWindowCloseGuard) => () => void;
  /** Used by docks so minimize/restore can animate towards the window's button. */
  registerDockTarget: (id: string, element: HTMLElement) => () => void;
  getDockTarget: (id: string) => HTMLElement | null;
  /** Called by `WebWindowHost` when its area resizes. */
  setBounds: (bounds: WebWindowSize) => void;

  /** Open windows (closing ones excluded), bottom to top. */
  useWindows: () => WebWindowInstance[];
  useActiveWindowId: () => string | null;
  useManagerState: <T>(selector: (state: WebWindowManagerState) => T) => T;
  /** Snapshot that updates whenever the layout changes (e.g. for auto-saving). */
  useLayoutSnapshot: () => WebWindowLayoutSnapshot;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyWebWindowManager = WebWindowManager<any>;

/** Non-serializable, per-window data kept outside the store (promises, callbacks, guards). */
export type WindowRuntime = {
  resolveResult: (result: unknown) => void;
  result: Promise<unknown>;
  guards: Set<WebWindowCloseGuard>;
  beforeClose?: WebWindowCloseGuard;
  onClose?: (result: unknown) => void;
  /** The title came from options or `setTitle`, not from the registry: `refreshEntryTexts` keeps it. */
  hasCustomTitle: boolean;
  /** Serializable subset of the options passed to `openWindow`, kept for snapshots. */
  snapshotOptions: WebWindowSnapshotOptions;
};
