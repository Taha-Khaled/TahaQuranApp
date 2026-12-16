/**
 * Filtering for the place picker, the only search in v1 (constitution V, research R5).
 * Used on place names and typed text only, never on sacred text (constitution II).
 */

// Arabic diacritics (fathatan … sukun, and the rest of the block up to U+065F), superscript alef,
// and tatweel.
const ARABIC_MARKS = /[\u064B-\u065F\u0670\u0640]/g;
// Latin combining accents left after NFD.
const LATIN_MARKS = /[\u0300-\u036F]/g;

export function normalizeForSearch(text: string): string {
  return text
    .normalize('NFD')
    .replace(LATIN_MARKS, '')
    .normalize('NFC')
    .replace(ARABIC_MARKS, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function words(text: string): string[] {
  return normalizeForSearch(text)
    .split(/[\s\-–,()'’]+/)
    .filter(word => word.length > 0);
}

/** Every word of every name, each also without a leading «ال». */
export function searchKeys(names: readonly string[]): string[] {
  const keys = new Set<string>();
  for (const name of names) {
    for (const word of words(name)) {
      keys.add(word);
      if (word.startsWith('ال') && word.length > 2) {
        keys.add(word.slice(2));
      }
    }
  }
  return [...keys];
}

/**
 * Entries whose keys contain, for every typed word, a key starting with it. Keeps the input order.
 * An empty query returns all entries.
 */
export function filterEntries<T>(
  entries: readonly T[],
  query: string,
  keysOf: (entry: T) => readonly string[],
): T[] {
  const typed = words(query);
  if (typed.length === 0) {
    return [...entries];
  }
  return entries.filter(entry => {
    const keys = keysOf(entry);
    return typed.every(word => keys.some(key => key.startsWith(word)));
  });
}
