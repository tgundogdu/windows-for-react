import { useEffect, useMemo, useState } from 'react';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { useWebWindowSearch, type WebWindowSearchResult } from 'react-web-windows';
import { getCategoryLabel } from './categories';
import { webWindows } from './web-windows';

type ResultGroup = { heading: string; results: WebWindowSearchResult[] };

const RESULT_LIMIT = 60;

const groupByCategory = (t: TFunction, results: WebWindowSearchResult[]): ResultGroup[] => {
  const groups = new Map<string, WebWindowSearchResult[]>();
  for (const result of results) {
    const heading = getCategoryLabel(t, result.entry.category);
    groups.set(heading, [...(groups.get(heading) ?? []), result]);
  }
  return [...groups].map(([heading, groupResults]) => ({ heading, results: groupResults }));
};

type CommandSearchProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Ctrl+K palette over the registry. Filtering is done by `useWebWindowSearch`, not cmdk. */
export const CommandSearch = ({ open, onOpenChange }: CommandSearchProps) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  // Searches the translated titles, descriptions and keywords of the current language.
  const results = useWebWindowSearch(webWindows, query, { limit: RESULT_LIMIT });

  // Empty query: browse by category. With a query: keep relevance order.
  const groups = useMemo<ResultGroup[]>(
    () => (query.trim() ? [{ heading: t('search.results'), results }] : groupByCategory(t, results)),
    [query, results, t]
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        onOpenChange(!open);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onOpenChange]);

  const handleSelect = (key: WebWindowSearchResult['entry']['key']) => {
    onOpenChange(false);
    setQuery('');
    webWindows.openByKey(key as Parameters<typeof webWindows.openByKey>[0]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-hidden p-0 sm:max-w-xl" showCloseButton={false}>
        <DialogTitle className="sr-only">{t('search.title')}</DialogTitle>
        <DialogDescription className="sr-only">{t('search.description')}</DialogDescription>
        <Command shouldFilter={false} className="**:[[cmdk-group-heading]]:text-muted-foreground">
          <CommandInput
            placeholder={t('search.placeholder', { count: webWindows.getSearchableEntries().length })}
            value={query}
            onValueChange={setQuery}
          />
          <CommandList className="max-h-105">
            <CommandEmpty>{t('search.empty')}</CommandEmpty>
            {groups.map(({ heading, results: groupResults }) => (
              <CommandGroup key={heading} heading={heading}>
                {groupResults.map(({ entry }) => {
                  const Icon = entry.icon;
                  return (
                    <CommandItem key={entry.key} value={entry.key} onSelect={() => handleSelect(entry.key)}>
                      {Icon && <Icon className="size-4 text-muted-foreground" />}
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate">{entry.title}</span>
                        {entry.description && (
                          <span className="truncate text-xs text-muted-foreground">{entry.description}</span>
                        )}
                      </div>
                      {query.trim() && entry.category && (
                        <span className="ml-auto shrink-0 text-xs text-muted-foreground">{getCategoryLabel(t, entry.category)}</span>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
};
