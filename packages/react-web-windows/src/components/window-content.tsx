import { memo, type ReactNode } from 'react';
import type { WebWindowRegistryEntry } from '../registry';
import type { RenderWebWindowError } from './host-context';
import { WindowBoundary } from './window-boundary';

type WindowContentProps = {
  component: WebWindowRegistryEntry['component'];
  props: Record<string, unknown>;
  loadingFallback: ReactNode;
  renderError: RenderWebWindowError;
};

/**
 * Renders the registered component. Memoized so frame-level changes (focus, z-index, position, view)
 * don't re-render window content; it only re-renders when its props change (`setWindowProps`)
 * or when it subscribes to something itself (e.g. `useWebWindow`).
 */
export const WindowContent = memo(({ component: Component, props, loadingFallback, renderError }: WindowContentProps) => (
  <WindowBoundary loadingFallback={loadingFallback} renderError={renderError}>
    <Component {...props} />
  </WindowBoundary>
));

WindowContent.displayName = 'WindowContent';
