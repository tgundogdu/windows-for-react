import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Rnd } from 'react-rnd';
import { useStore } from 'zustand';
import { WindowContext } from '../context';
import { useAspectRatioLock } from '../hooks/use-aspect-ratio-lock';
import { useModalFocus } from '../hooks/use-modal-focus';
import { useWindowViewAnimation } from '../hooks/use-window-view-animation';
import type { WebWindowChromeComponent, WebWindowChromeProps, WebWindowRect, WebWindowSize } from '../types';
import { cx } from '../utils/cx';
import { getZIndex } from '../z-order';
import { DefaultChrome } from './default-chrome';
import { useWindowHost } from './host-context';
import { WindowContent } from './window-content';
import { DRAG_HANDLE_CLASS, WEB_WINDOW_NO_DRAG_CLASS } from './window-drag-handle';

/** Maximized windows fill the host area minus the gap; others use their own rect. */
const getFrameRect = (rect: WebWindowRect, maximizedBounds: WebWindowSize | null, gap: number) =>
  maximizedBounds
    ? { position: { x: gap, y: gap }, size: { width: maximizedBounds.width - gap * 2, height: maximizedBounds.height - gap * 2 } }
    : { position: { x: rect.x, y: rect.y }, size: { width: rect.width, height: rect.height } };

type WindowFrameProps = { id: string };

export const WindowFrame = memo(({ id }: WindowFrameProps) => {
  const { manager, classNames, messages, loadingFallback, renderError } = useWindowHost();
  const instance = useStore(manager.store, (state) => state.windows[id]);
  const zIndex = useStore(manager.store, (state) => getZIndex(state, id));
  const isActive = useStore(manager.store, (state) => state.activeId === id);
  const isFavorite = useStore(manager.store, (state) => {
    const key = state.windows[id]?.key;
    return key !== undefined && state.favorites.includes(key);
  });
  // Only maximized windows depend on the host size; others ignore bounds changes.
  const maximizedBounds = useStore(manager.store, (state) => (state.windows[id]?.view === 'maximized' ? state.bounds : null));

  const titleId = useId();
  const frameRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [isDragging, setDragging] = useState(false);

  const config = instance?.config;
  const view = instance?.view;
  const isClosing = instance?.status === 'closing';
  const isMaximized = view === 'maximized';
  // The entry can be missing for a moment when the registry changes (e.g. during HMR).
  const Content = instance ? manager.getEntry(instance.key)?.component : undefined;

  const { isHidden } = useWindowViewAnimation({
    frameRef,
    manager,
    id,
    view,
    status: instance?.status,
    animation: config?.animation
  });
  const { lockedRatio, chromeHeight } = useAspectRatioLock({
    frameRef,
    contentRef,
    manager,
    id,
    aspectRatio: config?.aspectRatio
  });
  const { handleKeyDown } = useModalFocus(frameRef, config?.layer === 'modal', isClosing);

  // A newly opened window takes focus unless something inside it (autoFocus) already has it.
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (frame && !frame.contains(document.activeElement)) frame.focus({ preventScroll: true });
  }, []);

  const contextValue = useMemo(() => ({ id, manager }), [id, manager]);

  // Chrome props are built only from these values, so a memoized custom chrome
  // skips renders caused by position, size or z-index changes.
  const key = instance?.key;
  const props = instance?.props;
  const title = config?.title;
  const icon = config?.icon;
  const layer = config?.layer ?? 'normal';
  const canClose = config?.closable ?? false;
  const canMinimize = config?.minimizable ?? false;
  const canMaximize = config?.maximizable ?? false;
  const canFavorite = config?.favoritable ?? false;
  const canDrag = Boolean(config?.draggable) && !isMaximized;

  const content = useMemo(
    () =>
      Content && (
        <div ref={contentRef} className={cx('rww-content', classNames.content)}>
          <WindowContent component={Content} props={props ?? {}} loadingFallback={loadingFallback} renderError={renderError} />
        </div>
      ),
    [Content, props, classNames.content, loadingFallback, renderError]
  );

  const chromeProps = useMemo<WebWindowChromeProps | null>(
    () =>
      key === undefined || view === undefined
        ? null
        : {
            window: { id, key, title, titleId, icon, view, isActive, layer },
            controls: {
              close: () => void manager.closeWindow(id),
              minimize: () => manager.minimizeWindow(id),
              toggleMaximize: () => manager.toggleMaximize(id),
              canClose,
              canMinimize,
              canMaximize,
              isFavorite,
              toggleFavorite: () => manager.toggleFavorite(key),
              canFavorite
            },
            dragHandleProps: {
              className: canDrag ? DRAG_HANDLE_CLASS : undefined,
              onDoubleClick: canMaximize ? () => manager.toggleMaximize(id) : undefined
            },
            messages,
            children: content
          },
    [
      id,
      manager,
      key,
      title,
      titleId,
      icon,
      view,
      isActive,
      layer,
      canClose,
      canMinimize,
      canMaximize,
      isFavorite,
      canFavorite,
      canDrag,
      messages,
      content
    ]
  );

  if (!instance || !config || !Content || !chromeProps) return null;

  const { position, size } = getFrameRect(instance.rect, maximizedBounds, manager.layout.gap);
  const opacity = isDragging ? config.opacity.dragging : isActive ? config.opacity.active : config.opacity.inactive;
  const Chrome: WebWindowChromeComponent | null =
    config.chrome === 'none' ? null : config.chrome === 'default' ? DefaultChrome : config.chrome;

  return (
    <Rnd
      position={position}
      size={size}
      bounds="parent"
      dragHandleClassName={DRAG_HANDLE_CLASS}
      cancel={`.${WEB_WINDOW_NO_DRAG_CLASS}`}
      disableDragging={!canDrag || isClosing}
      enableResizing={config.resizable && !isMaximized && !isClosing}
      lockAspectRatio={!isMaximized && lockedRatio ? lockedRatio : false}
      lockAspectRatioExtraHeight={chromeHeight}
      minWidth={config.minWidth}
      minHeight={config.minHeight}
      maxWidth={config.maxWidth}
      maxHeight={config.maxHeight}
      className={cx('rww-window', isClosing && 'rww-window-closing')}
      style={{ zIndex, opacity, display: isHidden ? 'none' : undefined }}
      onMouseDown={() => manager.focusWindow(id)}
      onDragStart={() => setDragging(true)}
      onDragStop={(_event, { x, y }) => {
        setDragging(false);
        if (x !== instance.rect.x || y !== instance.rect.y) manager.updateWindow(id, { x, y });
      }}
      onResizeStop={(_event, _direction, element, _delta, resizedPosition) => {
        const resizedSize = { width: element.offsetWidth, height: element.offsetHeight };
        // Anchored windows re-position from their anchor; passing x/y would release it.
        manager.updateWindow(id, config.anchor ? resizedSize : { ...resizedSize, ...resizedPosition });
      }}
    >
      <section
        ref={frameRef}
        role="dialog"
        aria-modal={config.layer === 'modal' || undefined}
        aria-labelledby={config.chrome === 'default' ? titleId : undefined}
        aria-label={config.chrome !== 'default' && typeof config.title === 'string' ? config.title : undefined}
        tabIndex={-1}
        data-rww-window-id={id}
        data-active={isActive || undefined}
        data-view={instance.view}
        data-status={instance.status}
        className={cx('rww-frame', classNames.frame, config.className)}
        onKeyDown={handleKeyDown}
      >
        <WindowContext.Provider value={contextValue}>
          {Chrome ? <Chrome {...chromeProps} /> : content}
        </WindowContext.Provider>
      </section>
    </Rnd>
  );
});

WindowFrame.displayName = 'WindowFrame';
