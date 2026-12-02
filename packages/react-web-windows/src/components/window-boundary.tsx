import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import type { RenderWebWindowError } from './host-context';

type ErrorBoundaryProps = {
  renderError: RenderWebWindowError;
  children: ReactNode;
};

type ErrorBoundaryState = { error: Error | null };

class WindowErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[react-web-windows] Window content crashed.', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    return this.state.error ? this.props.renderError(this.state.error, this.reset) : this.props.children;
  }
}

type WindowBoundaryProps = ErrorBoundaryProps & {
  loadingFallback: ReactNode;
};

/** Isolates each window: a crash or a pending lazy import never affects other windows. */
export const WindowBoundary = ({ renderError, loadingFallback, children }: WindowBoundaryProps) => (
  <WindowErrorBoundary renderError={renderError}>
    <Suspense fallback={loadingFallback}>{children}</Suspense>
  </WindowErrorBoundary>
);
