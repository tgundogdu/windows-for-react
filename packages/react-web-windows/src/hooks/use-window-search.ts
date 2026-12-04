import { useMemo } from 'react';
import { useStore } from 'zustand';
import type { WebWindowManager } from '../manager/types';
import type { WebWindowKey, WebWindowRegistry } from '../registry';
import { searchWebWindowRegistry, type WebWindowSearchOptions, type WebWindowSearchResult } from '../search';

/**
 * Searches the manager's searchable registry entries (translated by `getEntryText`). Component code is never loaded.
 * Pass a stable `normalize` function (module level or memoized) so the search index is reused.
 */
export const useWebWindowSearch = <R extends WebWindowRegistry>(
  manager: WebWindowManager<R>,
  query: string,
  { limit, normalize }: WebWindowSearchOptions = {}
): WebWindowSearchResult<WebWindowKey<R>>[] => {
  // Results follow `refreshEntryTexts` (language changes).
  const entryTexts = useStore(manager.store, (state) => state.entryTexts);
  return useMemo(
    () => searchWebWindowRegistry(manager.getSearchableEntries(), query, { limit, normalize }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- entryTexts is read through the manager
    [manager, query, limit, normalize, entryTexts]
  );
};
