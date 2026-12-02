import { useEffect, useRef } from 'react';
import { useWindowContext } from '../context';
import type { WebWindowCloseGuard } from '../types';

/**
 * Registers a guard for the current window. Return `false` (or resolve to `false`) to cancel closing.
 * `closeWindow(id, result, { force: true })` bypasses guards.
 */
export const useWebWindowCloseGuard = (guard: WebWindowCloseGuard): void => {
  const { id, manager } = useWindowContext('useWebWindowCloseGuard');
  const guardRef = useRef(guard);

  useEffect(() => {
    guardRef.current = guard;
  });

  useEffect(() => manager.registerCloseGuard(id, () => guardRef.current()), [id, manager]);
};
