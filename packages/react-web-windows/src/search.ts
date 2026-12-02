import type { WebWindowIcon } from './types';

export type WebWindowSearchEntry<K extends string = string> = {
  key: K;
  title: string;
  description?: string;
  keywords: string[];
  category?: string;
  icon?: WebWindowIcon;
};

export type WebWindowSearchResult<K extends string = string> = {
  entry: WebWindowSearchEntry<K>;
  score: number;
};

/** Turns query and entry text into a comparable form. Applied to both sides of every comparison. */
export type WebWindowSearchNormalize = (text: string) => string;

export type WebWindowSearchOptions = {
  limit?: number;
  /** Replaces the default language-neutral folding (e.g. to unify hiragana/katakana or add pinyin). */
  normalize?: WebWindowSearchNormalize;
};

/** Letters that carry no separable accent in Unicode, folded to their closest base letters. */
const FOLDED_LETTERS: Record<string, string> = {
  ı: 'i',
  ø: 'o',
  ł: 'l',
  đ: 'd',
  ħ: 'h',
  ß: 'ss',
  æ: 'ae',
  œ: 'oe',
  þ: 'th'
};
const FOLDED_LETTER_PATTERN = new RegExp(`[${Object.keys(FOLDED_LETTERS).join('')}]`, 'g');

/**
 * Default, language-neutral accent folding: case-insensitive and accent-insensitive for every script.
 * "Şirket İçi" → "sirket ici", "Straße" → "strasse", "Łódź" → "lodz", "Ｆｉｌｅ" → "file".
 */
export const normalizeWebWindowSearchText: WebWindowSearchNormalize = (text) =>
  text
    .normalize('NFKD') // splits accents off letters; also folds full-width forms and ligatures
    .replace(/\p{M}/gu, '') // drops every combining mark
    .toLowerCase() // locale-independent on purpose
    .replace(FOLDED_LETTER_PATTERN, (letter) => FOLDED_LETTERS[letter])
    .trim();

type IndexedEntry<K extends string> = {
  entry: WebWindowSearchEntry<K>;
  title: string;
  titleWords: string[];
  keywords: string[];
  category: string;
  description: string;
};

/** One index per entry list and normalize function. */
const indexCache = new WeakMap<WebWindowSearchEntry[], WeakMap<WebWindowSearchNormalize, IndexedEntry<string>[]>>();

const getIndex = <K extends string>(
  entries: WebWindowSearchEntry<K>[],
  normalize: WebWindowSearchNormalize
): IndexedEntry<K>[] => {
  let indexesByNormalize = indexCache.get(entries);
  if (!indexesByNormalize) {
    indexesByNormalize = new WeakMap();
    indexCache.set(entries, indexesByNormalize);
  }
  let index = indexesByNormalize.get(normalize);
  if (!index) {
    index = entries.map((entry) => {
      const title = normalize(entry.title);
      return {
        entry,
        title,
        titleWords: title.split(/\s+/),
        keywords: entry.keywords.map((keyword) => normalize(keyword)),
        category: normalize(entry.category ?? ''),
        description: normalize(entry.description ?? '')
      };
    });
    indexesByNormalize.set(normalize, index);
  }
  return index as IndexedEntry<K>[];
};

const scoreToken = (item: IndexedEntry<string>, token: string): number => {
  if (item.title.startsWith(token)) return 100;
  if (item.titleWords.some((word) => word.startsWith(token))) return 80;
  if (item.title.includes(token)) return 60;
  if (item.keywords.some((keyword) => keyword === token)) return 50;
  if (item.keywords.some((keyword) => keyword.includes(token))) return 40;
  if (item.category.includes(token)) return 30;
  if (item.description.includes(token)) return 20;
  return 0;
};

/**
 * Every query word must match somewhere (AND). Higher score for matches in title,
 * then keywords, category and description. An empty query returns all entries.
 */
export const searchWebWindowRegistry = <K extends string>(
  entries: WebWindowSearchEntry<K>[],
  query: string,
  { limit = Infinity, normalize = normalizeWebWindowSearchText }: WebWindowSearchOptions = {}
): WebWindowSearchResult<K>[] => {
  const tokens = normalize(query).split(/\s+/).filter(Boolean);
  const index = getIndex(entries, normalize);

  if (!tokens.length) {
    return index.slice(0, limit).map(({ entry }) => ({ entry, score: 0 }));
  }

  const results: WebWindowSearchResult<K>[] = [];
  for (const item of index) {
    let score = 0;
    for (const token of tokens) {
      const tokenScore = scoreToken(item, token);
      if (!tokenScore) {
        score = 0;
        break;
      }
      score += tokenScore;
    }
    if (score) results.push({ entry: item.entry, score });
  }

  return results
    // Ties are ordered alphabetically with the user's own locale rules.
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit);
};
