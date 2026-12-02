import { describe, expect, it, vi } from 'vitest';
import {
  normalizeWebWindowSearchText,
  searchWebWindowRegistry,
  type WebWindowSearchEntry
} from '../../src/search';

const createEntry = (key: string, title: string, extra: Partial<WebWindowSearchEntry> = {}): WebWindowSearchEntry => ({
  key,
  title,
  keywords: [],
  ...extra
});

const getKeys = (results: { entry: WebWindowSearchEntry }[]) => results.map(({ entry }) => entry.key);

describe('normalizeWebWindowSearchText', () => {
  it('lowercases', () => {
    expect(normalizeWebWindowSearchText('HeLLo')).toBe('hello');
  });

  it('strips accents', () => {
    expect(normalizeWebWindowSearchText('Café Ñandú Über')).toBe('cafe nandu uber');
    expect(normalizeWebWindowSearchText('Şirket İçi Görüşme')).toBe('sirket ici gorusme');
  });

  it('folds the Turkish dotless ı', () => {
    expect(normalizeWebWindowSearchText('ılık KIRMIZI')).toBe('ilik kirmizi');
  });

  it.each([
    ['Øre', 'ore'],
    ['Łódź', 'lodz'],
    ['Đorđe', 'dorde'],
    ['Ħamrun', 'hamrun'],
    ['Straße', 'strasse'],
    ['ẞ', 'ss'],
    ['Æsir', 'aesir'],
    ['Œuvre', 'oeuvre'],
    ['Þing', 'thing']
  ])('folds %s to %s', (input, expected) => {
    expect(normalizeWebWindowSearchText(input)).toBe(expected);
  });

  it('folds full-width forms and ligatures', () => {
    expect(normalizeWebWindowSearchText('Ｆｉｌｅ')).toBe('file');
    expect(normalizeWebWindowSearchText('ﬁle')).toBe('file');
  });

  it('trims surrounding whitespace but keeps inner whitespace', () => {
    expect(normalizeWebWindowSearchText('  hello   world \n')).toBe('hello   world');
  });

  it('returns an empty string for empty input', () => {
    expect(normalizeWebWindowSearchText('')).toBe('');
  });
});

describe('searchWebWindowRegistry scoring', () => {
  // One entry per scoring tier for the token "mem".
  const entries = [
    createEntry('none', 'Other'),
    createEntry('description', 'Delta', { description: 'Keeps a memo' }),
    createEntry('category', 'Gamma', { category: 'Memento' }),
    createEntry('keywordPartial', 'Beta', { keywords: ['memos'] }),
    createEntry('keywordExact', 'Alpha', { keywords: ['mem'] }),
    createEntry('titleIncludes', 'Remembered'),
    createEntry('titleWord', 'Big Memory'),
    createEntry('titlePrefix', 'Memory')
  ];

  it('ranks title prefix > title word > title substring > exact keyword > partial keyword > category > description', () => {
    const results = searchWebWindowRegistry(entries, 'mem');
    expect(results.map(({ entry, score }) => [entry.key, score])).toEqual([
      ['titlePrefix', 100],
      ['titleWord', 80],
      ['titleIncludes', 60],
      ['keywordExact', 50],
      ['keywordPartial', 40],
      ['category', 30],
      ['description', 20]
    ]);
  });

  it('excludes entries that do not match', () => {
    expect(getKeys(searchWebWindowRegistry(entries, 'zzz'))).toEqual([]);
  });

  it('matches regardless of case and accents on both sides', () => {
    const accented = [createEntry('settings', 'Ayarlar Şifre')];
    expect(getKeys(searchWebWindowRegistry(accented, 'SIFRE'))).toEqual(['settings']);
    expect(getKeys(searchWebWindowRegistry([createEntry('s', 'sifre')], 'Şİfre'))).toEqual(['s']);
  });
});

describe('searchWebWindowRegistry multi-word queries', () => {
  const entries = [
    createEntry('bigMemory', 'Big Memory'),
    createEntry('memory', 'Memory'),
    createEntry('gamma', 'Gamma', { category: 'Memento' })
  ];

  it('requires every word to match (AND) and sums the scores', () => {
    expect(searchWebWindowRegistry(entries, 'big mem')).toEqual([{ entry: entries[0], score: 180 }]);
  });

  it('combines matches from different fields', () => {
    expect(searchWebWindowRegistry(entries, 'mem gamma')).toEqual([{ entry: entries[2], score: 130 }]);
  });

  it('ignores extra whitespace between words', () => {
    expect(getKeys(searchWebWindowRegistry(entries, '  big    mem  '))).toEqual(['bigMemory']);
  });

  it('returns nothing when one word matches nothing', () => {
    expect(searchWebWindowRegistry(entries, 'mem nothing')).toEqual([]);
  });
});

describe('searchWebWindowRegistry empty query', () => {
  const entries = [createEntry('b', 'Bravo'), createEntry('a', 'Alpha'), createEntry('c', 'Charlie')];

  it('returns every entry in its original order with score 0', () => {
    expect(searchWebWindowRegistry(entries, '')).toEqual(entries.map((entry) => ({ entry, score: 0 })));
  });

  it('treats a whitespace-only query as empty', () => {
    expect(getKeys(searchWebWindowRegistry(entries, '   '))).toEqual(['b', 'a', 'c']);
  });

  it('applies the limit', () => {
    expect(getKeys(searchWebWindowRegistry(entries, '', { limit: 2 }))).toEqual(['b', 'a']);
  });

  it('returns nothing for an empty entry list', () => {
    expect(searchWebWindowRegistry([], '')).toEqual([]);
    expect(searchWebWindowRegistry([], 'x')).toEqual([]);
  });
});

describe('searchWebWindowRegistry options and ordering', () => {
  it('limits the number of results after ranking', () => {
    const entries = [createEntry('description', 'Delta', { description: 'note' }), createEntry('word', 'Big Notes'), createEntry('prefix', 'Notes')];
    expect(getKeys(searchWebWindowRegistry(entries, 'note', { limit: 2 }))).toEqual(['prefix', 'word']);
  });

  it('orders ties alphabetically by title', () => {
    const entries = [createEntry('c', 'Notes C'), createEntry('a', 'Notes A'), createEntry('b', 'Notes B')];
    expect(getKeys(searchWebWindowRegistry(entries, 'notes'))).toEqual(['a', 'b', 'c']);
  });

  it('uses a custom normalize function on both the query and the entries', () => {
    const entries = [createEntry('color', 'Colour picker'), createEntry('other', 'Other')];
    const normalize = (text: string) => text.toLowerCase().replace(/colour/g, 'color');
    expect(getKeys(searchWebWindowRegistry(entries, 'COLOR', { normalize }))).toEqual(['color']);
    expect(getKeys(searchWebWindowRegistry(entries, 'colour', { normalize }))).toEqual(['color']);
  });

  it('is case sensitive with an identity normalize function', () => {
    const entries = [createEntry('notes', 'Notes')];
    const identity = (text: string) => text;
    expect(searchWebWindowRegistry(entries, 'notes', { normalize: identity })).toEqual([]);
    expect(getKeys(searchWebWindowRegistry(entries, 'Notes', { normalize: identity }))).toEqual(['notes']);
  });
});

describe('searchWebWindowRegistry index cache', () => {
  const createEntries = () => [
    createEntry('a', 'Alpha', { keywords: ['first'], category: 'Letters', description: 'First letter' }),
    createEntry('b', 'Beta', { keywords: ['second'] })
  ];

  it('normalizes the entries only once per entry array and normalize function', () => {
    const entries = createEntries();
    const normalize = vi.fn((text: string) => text.toLowerCase());

    searchWebWindowRegistry(entries, 'alpha', { normalize });
    const callsAfterFirstSearch = normalize.mock.calls.length;
    // Query + (title, keyword, category, description) for both entries.
    expect(callsAfterFirstSearch).toBe(1 + 4 + 4);

    searchWebWindowRegistry(entries, 'beta', { normalize });
    expect(normalize).toHaveBeenCalledTimes(callsAfterFirstSearch + 1);
  });

  it('builds a new index for a different array', () => {
    const normalize = vi.fn((text: string) => text.toLowerCase());
    const entries = createEntries();
    searchWebWindowRegistry(entries, 'alpha', { normalize });
    const calls = normalize.mock.calls.length;

    searchWebWindowRegistry([...entries], 'alpha', { normalize });
    expect(normalize.mock.calls.length).toBe(calls * 2);
  });

  it('builds a separate index per normalize function', () => {
    const entries = createEntries();
    const identity = (text: string) => text;
    expect(getKeys(searchWebWindowRegistry(entries, 'alpha'))).toEqual(['a']);
    expect(searchWebWindowRegistry(entries, 'alpha', { normalize: identity })).toEqual([]);
    expect(getKeys(searchWebWindowRegistry(entries, 'alpha'))).toEqual(['a']);
  });
});
