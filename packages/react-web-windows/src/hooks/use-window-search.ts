import { useMemo } from 'react';
import type { WebWindowManager } from '../manager/types';
import type { WebWindowKey, WebWindowRegistry } from '../registry';
import { searchWebWindowRegistry, type WebWindowSearchOptions, type WebWindowSearchResult } from '../search';

/**
 * Searches the manager's searchable registry entries. Component code is never loaded.
 * Pass a stable `normalize` function (module level or memoized) so the search index is reused.
 */
export const useWebWindowSearch = <R extends WebWindowRegistry>(
  manager: WebWindowManager<R>,
  query: string,
  { limit, normalize }: WebWindowSearchOptions = {}
): WebWindowSearchResult<WebWindowKey<R>>[] =>
  useMemo(
    () => searchWebWindowRegistry(manager.getSearchableEntries(), query, { limit, normalize }),
    [manager, query, limit, normalize]
  );
