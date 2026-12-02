import { createContext, useContext } from 'react';
import type { AnyWebWindowManager } from './manager/types';

export type WindowContextValue = {
  id: string;
  manager: AnyWebWindowManager;
};

export const WindowContext = createContext<WindowContextValue | null>(null);

export const useWindowContext = (hookName: string): WindowContextValue => {
  const context = useContext(WindowContext);
  if (!context) throw new Error(`[react-web-windows] ${hookName} must be used inside a window.`);
  return context;
};
