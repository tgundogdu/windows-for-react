import { createContext, useContext, type ReactNode } from 'react';
import type { AnyWebWindowManager } from '../manager/types';
import type { WebWindowMessages } from '../messages';

export type WebWindowClassNames = Partial<
  Record<'layer' | 'backdrop' | 'frame' | 'header' | 'title' | 'controls' | 'content', string>
>;

export type RenderWebWindowError = (error: Error, reset: () => void) => ReactNode;

export type WindowHostContextValue = {
  manager: AnyWebWindowManager;
  classNames: WebWindowClassNames;
  /** The manager's current messages. */
  messages: WebWindowMessages;
  loadingFallback: ReactNode;
  renderError: RenderWebWindowError;
};

export const WindowHostContext = createContext<WindowHostContextValue | null>(null);

export const useWindowHost = (): WindowHostContextValue => {
  const context = useContext(WindowHostContext);
  if (!context) throw new Error('[react-web-windows] Window components must be rendered inside <WebWindowHost>.');
  return context;
};
