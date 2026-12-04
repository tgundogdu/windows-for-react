import { useStore } from 'zustand';
import type { AnyWebWindowManager } from '../manager/types';
import type { WebWindowMessages } from '../messages';

/** The manager's current messages; re-renders after `setMessages`. Use it in custom docks and chromes. */
export const useWebWindowMessages = (manager: AnyWebWindowManager): WebWindowMessages =>
  useStore(manager.store, (state) => state.messages);
