import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useStore } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import type { AnyWebWindowManager } from '../manager/types';
import { cx } from '../utils/cx';
import { focusFirstTabbable } from '../utils/focus';
import { findTopModalId } from '../z-order';
import {
  WindowHostContext,
  type RenderWebWindowError,
  type WebWindowClassNames,
  type WindowHostContextValue,
  useWindowHost
} from './host-context';
import { WindowBackdrop } from './window-backdrop';
import { WindowFrame } from './window-frame';

const EMPTY_CLASS_NAMES: WebWindowClassNames = {};

const DefaultLoadingFallback = () => <div className="rww-fallback">{useWindowHost().messages.fallback.loading}</div>;

const DEFAULT_LOADING_FALLBACK = <DefaultLoadingFallback />;

const DefaultErrorFallback = ({ error, reset }: { error: Error; reset: () => void }) => {
  const { fallback } = useWindowHost().messages;
  return (
    <div className="rww-fallback">
      <p className="rww-fallback-title">{fallback.errorTitle}</p>
      <p className="rww-fallback-message">{error.message}</p>
      <button type="button" className="rww-fallback-button" onClick={reset}>
        {fallback.retry}
      </button>
    </div>
  );
};

const defaultRenderError: RenderWebWindowError = (error, reset) => <DefaultErrorFallback error={error} reset={reset} />;

export type WebWindowHostProps = {
  manager: AnyWebWindowManager;
  /**
   * `false` (default): windows cover the viewport and are portaled to `document.body`.
   * `true`: windows stay inside the nearest positioned parent.
   */
  contained?: boolean;
  /** Portal target when not contained. Default: `document.body`. */
  portalContainer?: HTMLElement;
  classNames?: WebWindowClassNames;
  loadingFallback?: ReactNode;
  renderError?: RenderWebWindowError;
};

export const WebWindowHost = ({
  manager,
  contained = false,
  portalContainer,
  classNames = EMPTY_CLASS_NAMES,
  loadingFallback = DEFAULT_LOADING_FALLBACK,
  renderError = defaultRenderError
}: WebWindowHostProps) => {
  const layerRef = useRef<HTMLDivElement>(null);
  // Insertion order keeps DOM nodes stable; stacking is handled by z-index only.
  const windowIds = useStore(manager.store, useShallow((state) => Object.keys(state.windows)));
  const messages = useStore(manager.store, (state) => state.messages);
  const direction = useStore(manager.store, (state) => state.direction);

  const contextValue = useMemo<WindowHostContextValue>(
    () => ({ manager, classNames, messages, loadingFallback, renderError }),
    [manager, classNames, messages, loadingFallback, renderError]
  );

  // Keep window bounds in sync with the layer size.
  useLayoutEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const syncBounds = () => manager.setBounds({ width: layer.clientWidth, height: layer.clientHeight });
    syncBounds();
    const observer = new ResizeObserver(syncBounds);
    observer.observe(layer);
    return () => observer.disconnect();
  }, [manager]);

  useEffect(() => {
    const findFrame = (id: string) => layerRef.current?.querySelector<HTMLElement>(`[data-rww-window-id="${CSS.escape(id)}"]`);

    // Escape closes the active window when it allows it and focus is not inside another overlay.
    const closeActiveOnEscape = (event: KeyboardEvent) => {
      const { activeId, windows } = manager.store.getState();
      const config = activeId ? windows[activeId].config : null;
      if (!activeId || !config?.closable || !config.closeOnEscape) return;

      const activeElement = document.activeElement;
      const focusIsFree = !activeElement || activeElement === document.body || findFrame(activeId)?.contains(activeElement);
      if (!focusIsFree) return;

      event.preventDefault();
      manager.closeWindow(activeId);
    };

    // While a modal is open, Tab from outside it (page behind, lower windows, body) moves focus into the modal.
    // Elements placed after the layer (e.g. popovers portaled from inside the modal) are left alone.
    const keepFocusInModal = (event: KeyboardEvent) => {
      const layer = layerRef.current;
      const state = manager.store.getState();
      const modalId = findTopModalId(state);
      if (!layer || !modalId || state.windows[modalId].status !== 'open') return;

      const modalFrame = findFrame(modalId);
      const activeElement = document.activeElement;
      if (!modalFrame || (activeElement && modalFrame.contains(activeElement))) return;

      const isBehindModal =
        !activeElement ||
        activeElement === document.body ||
        layer.contains(activeElement) ||
        Boolean(layer.compareDocumentPosition(activeElement) & Node.DOCUMENT_POSITION_PRECEDING);
      if (!isBehindModal) return;

      event.preventDefault();
      focusFirstTabbable(modalFrame);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === 'Escape') closeActiveOnEscape(event);
      else if (event.key === 'Tab') keepFocusInModal(event);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [manager]);

  const layer = (
    <div
      ref={layerRef}
      data-rww-layer=""
      // Set explicitly: a portaled layer would otherwise only inherit the page direction.
      dir={direction}
      data-contained={contained || undefined}
      className={cx('rww-layer', classNames.layer)}
      style={{ zIndex: manager.layout.zIndex }}
    >
      <WindowHostContext.Provider value={contextValue}>
        <WindowBackdrop />
        {windowIds.map((id) => (
          <WindowFrame key={id} id={id} />
        ))}
      </WindowHostContext.Provider>
    </div>
  );

  if (contained) return layer;
  return createPortal(layer, portalContainer ?? document.body);
};
