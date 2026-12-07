import { useMemo } from 'react';
import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { createStore } from 'zustand/vanilla';
import { getExitDuration } from './animations';
import { DEFAULT_WINDOW_SIZE, getFallbackBounds, WEB_WINDOW_DEFAULT_LAYOUT } from './defaults';
import { fitRect, isSameRect, isShallowEqual } from './manager/geometry';
import { resolveAspectRatio, resolveConfig, resolveOpacity } from './manager/resolve-config';
import { buildSnapshot, isSupportedSnapshot, pickSnapshotOptions } from './manager/snapshot';
import { resolveMessages, type WebWindowMessagesInput } from './messages';
import type {
  WebWindowCloseOptions,
  WebWindowHandle,
  WebWindowManager,
  WebWindowManagerConfig,
  WindowRuntime
} from './manager/types';
import { arrangeWindows, clampPosition, clampSize, getWebWindowAnchorPosition, resolvePlacement } from './placement';
import type {
  OpenWebWindowArgs,
  WebWindowComponentProps,
  WebWindowEntryText,
  WebWindowKey,
  WebWindowRegistry,
  WebWindowRegistryEntry
} from './registry';
import type { WebWindowSearchEntry } from './search';
import type {
  WebWindowArrangeMode,
  WebWindowCloseGuard,
  WebWindowConfig,
  WebWindowDirection,
  WebWindowInstance,
  WebWindowLayout,
  WebWindowLayoutSnapshot,
  WebWindowManagerState,
  WebWindowOptions,
  WebWindowSize,
  WebWindowUpdate
} from './types';
import { createWindowId } from './utils/id';
import { bringToTop, findActiveId, isInteractive, sortByLayer } from './z-order';

const selectOpenWindows = (state: WebWindowManagerState): WebWindowInstance[] =>
  state.order.map((id) => state.windows[id]).filter((instance) => instance.status === 'open');

const selectVisibleWindows = (state: WebWindowManagerState): WebWindowInstance[] =>
  state.order.map((id) => state.windows[id]).filter(isInteractive);

/**
 * Creates a window manager: a vanilla zustand store (serializable window state) plus
 * runtime maps for what can't live in the store (result promises, close guards, dock targets).
 * Create it once at module level and import it anywhere; it works outside React too.
 */
export function createWebWindows<const R extends WebWindowRegistry>(config: WebWindowManagerConfig<R>): WebWindowManager<R> {
  const { registry, defaults = {}, onLimitExceeded, favorites: favoritesConfig, getEntryText: translateEntry } = config;
  const layout: WebWindowLayout = { ...WEB_WINDOW_DEFAULT_LAYOUT, ...config.layout };
  const defaultPlacement = resolvePlacement(layout.placement);

  /** Registry keys only, without duplicates, in the given order. */
  const toFavoriteKeys = (keys: readonly string[]): WebWindowKey<R>[] =>
    [...new Set(keys)].filter((key): key is WebWindowKey<R> => Object.hasOwn(registry, key));

  const initialFavorites = toFavoriteKeys(
    favoritesConfig?.initial ?? Object.keys(registry).filter((key) => registry[key].favorite)
  );

  /** Registry texts with the app's translations (`getEntryText`) applied. */
  const buildEntryTexts = (): Record<string, WebWindowEntryText> =>
    Object.fromEntries(
      (Object.keys(registry) as WebWindowKey<R>[]).map((key) => {
        const entry = registry[key];
        const {
          title = entry.title,
          description = entry.description,
          keywords = entry.keywords ?? []
        } = translateEntry?.(key, entry) ?? {};
        return [key, { title, description, keywords }];
      })
    );

  const store = createStore<WebWindowManagerState>()(() => ({
    windows: {},
    order: [],
    activeId: null,
    bounds: getFallbackBounds(),
    favorites: initialFavorites,
    messages: resolveMessages(config.messages),
    entryTexts: buildEntryTexts(),
    direction: config.direction ?? 'ltr'
  }));

  const runtimes = new Map<string, WindowRuntime>();
  const dockTargets = new Map<string, HTMLElement>();
  const removalTimers = new Map<string, ReturnType<typeof setTimeout>>();

  // ---------------------------------------------------------------------------------------------
  // Queries
  // ---------------------------------------------------------------------------------------------

  const getWindow = (id: string) => store.getState().windows[id];
  const isOpen = (id: string) => getWindow(id)?.status === 'open';
  const getEntry = (key: string): WebWindowRegistryEntry | undefined => registry[key as WebWindowKey<R>];
  const getEntryText = (key: string): WebWindowEntryText | undefined => {
    const { entryTexts } = store.getState();
    return Object.hasOwn(entryTexts, key) ? entryTexts[key] : undefined;
  };

  // ---------------------------------------------------------------------------------------------
  // State updates
  // ---------------------------------------------------------------------------------------------

  /** Applies a partial change to one window. No-op patches keep the state untouched so nothing re-renders. */
  const patchWindow = (id: string, patch: (instance: WebWindowInstance) => Partial<WebWindowInstance>) => {
    store.setState((state) => {
      const instance = state.windows[id];
      if (!instance || instance.status === 'closing') return state;
      const nextInstance = { ...instance, ...patch(instance) };
      if (isShallowEqual(nextInstance, instance)) return state;
      const windows = { ...state.windows, [id]: nextInstance };
      return { windows, activeId: findActiveId(state.order, windows) };
    });
  };

  const removeWindow = (id: string) => {
    clearTimeout(removalTimers.get(id));
    removalTimers.delete(id);
    store.setState((state) => {
      if (!state.windows[id]) return state;
      const windows = { ...state.windows };
      delete windows[id];
      const order = state.order.filter((orderId) => orderId !== id);
      return { windows, order, activeId: findActiveId(order, windows) };
    });
  };

  // ---------------------------------------------------------------------------------------------
  // View commands
  // ---------------------------------------------------------------------------------------------

  /** Brings a window to the top of its layer; a minimized window is restored to its previous view. */
  const focusWindow = (id: string) => {
    store.setState((state) => {
      const instance = state.windows[id];
      if (!instance || instance.status === 'closing') return state;
      const isTopmost = state.order[state.order.length - 1] === id;
      if (isTopmost && instance.view !== 'minimized' && state.activeId === id) return state;

      const windows =
        instance.view === 'minimized' ? { ...state.windows, [id]: { ...instance, view: instance.restoreView } } : state.windows;
      const order = bringToTop(state.order, id, windows);
      return { windows, order, activeId: findActiveId(order, windows) };
    });
  };

  const minimizeWindow = (id: string) =>
    patchWindow(id, (instance) => (instance.view === 'minimized' ? {} : { view: 'minimized', restoreView: instance.view }));

  const maximizeWindow = (id: string) => {
    patchWindow(id, () => ({ view: 'maximized', restoreView: 'maximized' }));
    focusWindow(id);
  };

  const restoreWindow = (id: string) => {
    const instance = getWindow(id);
    if (!instance) return;
    if (instance.view === 'maximized') patchWindow(id, () => ({ view: 'normal', restoreView: 'normal' }));
    focusWindow(id);
  };

  const toggleMaximize = (id: string) => {
    const instance = getWindow(id);
    if (!instance) return;
    if (instance.view === 'maximized') restoreWindow(id);
    else maximizeWindow(id);
  };

  /**
   * Moving (`x`/`y` without `anchor`) releases the anchor. Resizing an anchored window
   * (`width`/`height` only) keeps it anchored and re-positions it.
   */
  const updateWindow = (id: string, patch: WebWindowUpdate) => {
    const { bounds } = store.getState();
    if (patch.title !== undefined) setCustomTitle(id, patch.title);
    patchWindow(id, (instance) => {
      const { title, icon, className, chrome, closable, showInDock, anchor, aspectRatio, opacity, ...rectPatch } = patch;
      const isMove = rectPatch.x !== undefined || rectPatch.y !== undefined;
      const nextConfig: WebWindowConfig = {
        ...instance.config,
        ...(title !== undefined && { title }),
        ...(icon !== undefined && { icon }),
        ...(className !== undefined && { className }),
        ...(chrome !== undefined && { chrome }),
        ...(closable !== undefined && { closable }),
        ...(showInDock !== undefined && { showInDock }),
        ...(aspectRatio !== undefined && { aspectRatio: resolveAspectRatio(aspectRatio) }),
        ...(opacity !== undefined && { opacity: resolveOpacity(opacity) }),
        anchor: anchor !== undefined ? anchor : isMove ? null : instance.config.anchor
      };
      // Unchanged parts keep their reference (e.g. a drag only replaces `rect`, not `config`).
      const nextWindowConfig = isShallowEqual(nextConfig, instance.config) ? instance.config : nextConfig;
      const nextRect = fitRect({ ...instance.rect, ...rectPatch }, nextWindowConfig, bounds, layout.gap);
      return { config: nextWindowConfig, rect: isSameRect(nextRect, instance.rect) ? instance.rect : nextRect };
    });
  };

  const setWindowProps = (id: string, props: Record<string, unknown>) => patchWindow(id, () => ({ props }));

  /** Anchored windows keep their place. */
  const arrange = (mode: WebWindowArrangeMode) => {
    store.setState((state) => {
      const arrangeable = selectVisibleWindows(state).filter((instance) => !instance.config.anchor);
      const rects = arrangeWindows(mode, arrangeable, state.bounds, layout, state.direction);
      const windows = { ...state.windows };
      for (const instance of arrangeable) {
        windows[instance.id] = { ...instance, rect: rects[instance.id], view: 'normal', restoreView: 'normal' };
      }
      return { windows };
    });
  };

  /** Called by the host when its area resizes. Only windows whose rect actually changes get a new reference. */
  const setBounds = (bounds: WebWindowSize) => {
    store.setState((state) => {
      if (state.bounds.width === bounds.width && state.bounds.height === bounds.height) return state;
      let windows = state.windows;
      for (const [id, instance] of Object.entries(state.windows)) {
        const rect = fitRect(instance.rect, instance.config, bounds, layout.gap);
        if (isSameRect(rect, instance.rect)) continue;
        if (windows === state.windows) windows = { ...state.windows };
        windows[id] = { ...instance, rect };
      }
      return windows === state.windows ? { bounds } : { bounds, windows };
    });
  };

  // ---------------------------------------------------------------------------------------------
  // Opening and closing
  // ---------------------------------------------------------------------------------------------

  /** A title from options or `setTitle` wins over the registry title, also after `refreshEntryTexts`. */
  const setCustomTitle = (id: string, title: WebWindowOptions['title']) => {
    const runtime = runtimes.get(id);
    if (!runtime) return;
    runtime.hasCustomTitle = true;
    if (typeof title === 'string') runtime.snapshotOptions.title = title;
    else delete runtime.snapshotOptions.title;
  };

  const getHandle = (id: string): WebWindowHandle | null => {
    const runtime = runtimes.get(id);
    if (!runtime) return null;
    return {
      id,
      result: runtime.result,
      close: (result) => closeWindow(id, result),
      focus: () => focusWindow(id),
      minimize: () => minimizeWindow(id),
      maximize: () => maximizeWindow(id),
      restore: () => restoreWindow(id),
      update: (patch) => updateWindow(id, patch)
    };
  };

  /** Initial rect: anchored, explicit x/y, or the placement strategy; always inside the bounds. */
  const getInitialRect = (options: WebWindowOptions, windowConfig: WebWindowConfig, state: WebWindowManagerState) => {
    const { bounds } = state;
    const size = clampSize(
      { width: options.width ?? DEFAULT_WINDOW_SIZE.width, height: options.height ?? DEFAULT_WINDOW_SIZE.height },
      bounds,
      layout.gap,
      windowConfig
    );
    if (windowConfig.anchor) {
      return { ...getWebWindowAnchorPosition(windowConfig.anchor, size, bounds, layout.gap), ...size };
    }

    const placement = options.placement ? resolvePlacement(options.placement) : defaultPlacement;
    const placed =
      options.x !== undefined && options.y !== undefined
        ? { x: options.x, y: options.y }
        : placement({
            size,
            bounds,
            gap: layout.gap,
            cascadeOffset: layout.cascadeOffset,
            windows: selectVisibleWindows(state),
            direction: state.direction
          });
    const position = clampPosition({ x: options.x ?? placed.x, y: options.y ?? placed.y }, size, bounds, layout.gap);
    return { ...position, ...size };
  };

  const createRuntime = (options: WebWindowOptions, callOptions: WebWindowOptions): WindowRuntime => {
    let resolveResult: (result: unknown) => void = () => {};
    const result = new Promise<unknown>((resolve) => {
      resolveResult = resolve;
    });
    return {
      result,
      resolveResult,
      guards: new Set(),
      beforeClose: options.beforeClose,
      onClose: options.onClose,
      hasCustomTitle: options.title !== undefined,
      snapshotOptions: pickSnapshotOptions(callOptions)
    };
  };

  const openByKey = (key: WebWindowKey<R>, props: Record<string, unknown> = {}, callOptions: WebWindowOptions = {}) => {
    const entry: WebWindowRegistryEntry | undefined = registry[key];
    if (!entry) throw new Error(`[react-web-windows] Unknown window key "${key}".`);

    const options: WebWindowOptions = { ...defaults, ...entry.defaults, ...callOptions };

    // A window with the same id that is still animating out is replaced immediately.
    if (options.id && getWindow(options.id)?.status === 'closing') removeWindow(options.id);

    const state = store.getState();
    const existing = options.id ? state.windows[options.id] : undefined;
    if (existing) {
      if (options.ifExists === 'update') {
        patchWindow(existing.id, (instance) => ({
          props,
          config: {
            ...instance.config,
            ...(callOptions.title !== undefined && { title: callOptions.title }),
            ...(callOptions.icon !== undefined && { icon: callOptions.icon })
          }
        }));
        if (callOptions.title !== undefined) setCustomTitle(existing.id, callOptions.title);
      }
      focusWindow(existing.id);
      return getHandle(existing.id)!;
    }

    const sameKeyIds = state.order.filter((id) => state.windows[id].key === key && state.windows[id].status === 'open');
    if (entry.maxInstances !== undefined && sameKeyIds.length >= entry.maxInstances) {
      const focusedId = sameKeyIds[sameKeyIds.length - 1];
      focusWindow(focusedId);
      onLimitExceeded?.({ key, maxInstances: entry.maxInstances, focusedId });
      return getHandle(focusedId)!;
    }

    const id = options.id ?? createWindowId(key);
    const windowConfig = resolveConfig(options, { ...entry, title: getEntryText(key)?.title ?? entry.title }, layout);
    const view = options.view ?? 'normal';
    const instance: WebWindowInstance = {
      id,
      key,
      props,
      config: windowConfig,
      rect: getInitialRect(options, windowConfig, state),
      view,
      restoreView: view,
      status: 'open'
    };

    runtimes.set(id, createRuntime(options, callOptions));
    store.setState((current) => {
      const windows = { ...current.windows, [id]: instance };
      const order = sortByLayer([...current.order, id], windows);
      return { windows, order, activeId: findActiveId(order, windows) };
    });

    return getHandle(id)!;
  };

  const openWindow = (<K extends WebWindowKey<R>>(key: K, ...[props, options]: OpenWebWindowArgs<WebWindowComponentProps<R, K>>) =>
    openByKey(key, props as Record<string, unknown> | undefined, options)) as WebWindowManager<R>['openWindow'];

  /**
   * Runs guards, then resolves `result`/`onClose` right away. The window stays in the store as
   * `'closing'` while the frame plays the exit animation, and is removed when it ends.
   */
  const closeWindow = async (id: string, result?: unknown, { force = false }: WebWindowCloseOptions = {}) => {
    const runtime = runtimes.get(id);
    if (!isOpen(id) || !runtime) return false;

    if (!force) {
      const guards = [runtime.beforeClose, ...runtime.guards].filter((guard): guard is WebWindowCloseGuard => Boolean(guard));
      for (const guard of guards) {
        if (!(await guard())) return false;
      }
    }
    if (!isOpen(id)) return false;

    runtimes.delete(id);
    dockTargets.delete(id);

    const instance = getWindow(id);
    const exitDuration = instance.view === 'minimized' ? 0 : getExitDuration(instance.config.animation);
    if (exitDuration === 0) {
      removeWindow(id);
    } else {
      store.setState((state) => {
        const windows = { ...state.windows, [id]: { ...state.windows[id], status: 'closing' as const } };
        return { windows, activeId: findActiveId(state.order, windows) };
      });
      // Removal is owned by the manager so it also happens when no host is mounted.
      removalTimers.set(id, setTimeout(() => removeWindow(id), exitDuration + 50));
    }

    runtime.resolveResult(result);
    runtime.onClose?.(result);
    return true;
  };

  /** Windows with `closable: false` are skipped unless `force` is set. */
  const closeAll = async (options?: WebWindowCloseOptions) => {
    const { order, windows } = store.getState();
    const ids = [...order].reverse().filter((id) => options?.force || windows[id].config.closable);
    for (const id of ids) await closeWindow(id, undefined, options);
  };

  // ---------------------------------------------------------------------------------------------
  // Layout snapshots
  // ---------------------------------------------------------------------------------------------

  const getSnapshotOptions = (id: string) => runtimes.get(id)?.snapshotOptions;

  const getLayoutSnapshot = () => {
    const state = store.getState();
    return buildSnapshot({
      instances: selectOpenWindows(state),
      activeId: state.activeId,
      bounds: state.bounds,
      getSnapshotOptions
    });
  };

  const restoreLayout = (snapshot: WebWindowLayoutSnapshot) => {
    if (!isSupportedSnapshot(snapshot)) {
      console.warn('[react-web-windows] Unsupported layout snapshot; nothing restored.');
      return;
    }
    for (const saved of snapshot.windows) {
      if (!getEntry(saved.key)) {
        console.warn(`[react-web-windows] Snapshot window "${saved.id}" skipped: unknown key "${saved.key}".`);
        continue;
      }
      if (getWindow(saved.id)) continue;

      openByKey(saved.key as WebWindowKey<R>, saved.props, {
        ...saved.options,
        id: saved.id,
        x: saved.rect.x,
        y: saved.rect.y,
        width: saved.rect.width,
        height: saved.rect.height,
        view: saved.restoreView
      });
      if (saved.view === 'minimized') {
        // Applied before the first render, so the window starts hidden without a minimize animation.
        patchWindow(saved.id, () => ({ view: 'minimized', restoreView: saved.restoreView }));
      }
    }
    if (snapshot.activeId && isOpen(snapshot.activeId)) focusWindow(snapshot.activeId);
  };

  // ---------------------------------------------------------------------------------------------
  // Favorites (registry keys, not window instances)
  // ---------------------------------------------------------------------------------------------

  const getFavorites = () => store.getState().favorites as WebWindowKey<R>[];
  const isFavorite = (key: WebWindowKey<R>) => store.getState().favorites.includes(key);

  const setFavorites = (keys: readonly WebWindowKey<R>[]) => {
    const next = toFavoriteKeys(keys);
    const current = getFavorites();
    if (next.length === current.length && next.every((key, index) => key === current[index])) return;
    store.setState({ favorites: next });
    favoritesConfig?.onChange?.(next);
  };

  const setFavorite = (key: WebWindowKey<R>, value: boolean) => {
    if (isFavorite(key) === value) return;
    setFavorites(value ? [...getFavorites(), key] : getFavorites().filter((favorite) => favorite !== key));
  };

  const toggleFavorite = (key: WebWindowKey<R>) => setFavorite(key, !isFavorite(key));

  // ---------------------------------------------------------------------------------------------
  // Registrations (content guards, dock buttons) and search
  // ---------------------------------------------------------------------------------------------

  const registerCloseGuard = (id: string, guard: WebWindowCloseGuard) => {
    runtimes.get(id)?.guards.add(guard);
    return () => {
      runtimes.get(id)?.guards.delete(guard);
    };
  };

  const registerDockTarget = (id: string, element: HTMLElement) => {
    dockTargets.set(id, element);
    return () => {
      if (dockTargets.get(id) === element) dockTargets.delete(id);
    };
  };

  const getDockTarget = (id: string) => dockTargets.get(id) ?? null;

  // Rebuilt only when the entry texts change (`refreshEntryTexts`), so search indexes stay cached.
  let searchable: { texts: Record<string, WebWindowEntryText>; entries: WebWindowSearchEntry<WebWindowKey<R>>[] } | undefined;
  const getSearchableEntries = () => {
    const { entryTexts } = store.getState();
    if (searchable?.texts !== entryTexts) {
      const entries = (Object.keys(registry) as WebWindowKey<R>[])
        .filter((key) => registry[key].searchable !== false)
        .map((key) => {
          const { category, icon } = registry[key];
          return { key, ...entryTexts[key], category, icon };
        });
      searchable = { texts: entryTexts, entries };
    }
    return searchable.entries;
  };

  // ---------------------------------------------------------------------------------------------
  // Texts (package messages and translated registry texts)
  // ---------------------------------------------------------------------------------------------

  const getMessages = () => store.getState().messages;
  const setMessages = (messages: WebWindowMessagesInput) => store.setState({ messages: resolveMessages(messages) });

  const getDirection = () => store.getState().direction;
  /** Open windows keep their place; new windows and `arrange` follow the new direction. */
  const setDirection = (direction: WebWindowDirection) => {
    if (getDirection() !== direction) store.setState({ direction });
  };

  /** Open windows without their own title switch to the new registry title. */
  const refreshEntryTexts = () => {
    const entryTexts = buildEntryTexts();
    store.setState((state) => {
      let windows = state.windows;
      for (const [id, instance] of Object.entries(state.windows)) {
        const title = entryTexts[instance.key]?.title;
        if (title === undefined || title === instance.config.title || runtimes.get(id)?.hasCustomTitle !== false) continue;
        if (windows === state.windows) windows = { ...state.windows };
        windows[id] = { ...instance, config: { ...instance.config, title } };
      }
      return { entryTexts, windows };
    });
  };

  return {
    registry,
    layout,
    store,
    openWindow,
    openByKey,
    closeWindow,
    closeAll,
    focusWindow,
    minimizeWindow,
    maximizeWindow,
    restoreWindow,
    toggleMaximize,
    updateWindow,
    setWindowProps,
    arrange,
    getWindow,
    getEntry,
    getHandle,
    isOpen,
    getSearchableEntries,
    getEntryText,
    refreshEntryTexts,
    getMessages,
    setMessages,
    getDirection,
    setDirection,
    getFavorites,
    isFavorite,
    setFavorite,
    toggleFavorite,
    setFavorites,
    getLayoutSnapshot,
    restoreLayout,
    registerCloseGuard,
    registerDockTarget,
    getDockTarget,
    setBounds,
    useWindows: () => useStore(store, useShallow(selectOpenWindows)),
    useActiveWindowId: () => useStore(store, (state) => state.activeId),
    useManagerState: (selector) => useStore(store, selector),
    useLayoutSnapshot: () => {
      const instances = useStore(store, useShallow(selectOpenWindows));
      const activeId = useStore(store, (state) => state.activeId);
      const bounds = useStore(store, (state) => state.bounds);
      return useMemo(
        () => buildSnapshot({ instances, activeId, bounds, getSnapshotOptions }),
        [instances, activeId, bounds]
      );
    }
  };
}
