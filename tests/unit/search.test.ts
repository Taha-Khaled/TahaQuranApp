import { filterEntries, normalizeForSearch, searchKeys } from '../../src/places/search';

type Entry = { name: string; en: string; alt: string[] };

const entries: Entry[] = [
  { name: 'الإسكندرية', en: 'Alexandria', alt: [] },
  { name: 'الشرقية', en: 'Sharqia', alt: ['الزقازيق', 'Zagazig'] },
  { name: 'كفر الشيخ', en: 'Kafr el-Sheikh', alt: [] },
  { name: 'المنيا', en: 'Minya', alt: [] },
  { name: 'Île-de-France', en: 'Île-de-France', alt: [] },
];

const keysOf = (e: Entry) => searchKeys([e.name, e.en, ...e.alt]);
const names = (query: string) => filterEntries(entries, query, keysOf).map(e => e.name);

describe('normalizeForSearch', () => {
  it('removes diacritics and tatweel', () => {
    expect(normalizeForSearch('مِصْرُ')).toBe('مصر');
    expect(normalizeForSearch('القـــاهرة')).toBe('القاهره');
  });

  it('unifies alef forms, taa marbuta and alef maqsura', () => {
    expect(normalizeForSearch('أإآٱا')).toBe('ااااا');
    expect(normalizeForSearch('مدينة')).toBe('مدينه');
    expect(normalizeForSearch('مستشفى')).toBe('مستشفي');
  });

  it('lower-cases Latin, drops accents and collapses spaces', () => {
    expect(normalizeForSearch('  Île-de-France  ')).toBe('ile-de-france');
    expect(normalizeForSearch('Kafr   el')).toBe('kafr el');
  });
});

describe('filterEntries', () => {
  it('returns everything, in order, for an empty query', () => {
    expect(names('')).toEqual(entries.map(e => e.name));
    expect(names('   ')).toEqual(entries.map(e => e.name));
  });

  it('matches the start of a word, with or without a leading ال', () => {
    expect(names('شرق')).toEqual(['الشرقية']);
    expect(names('الشرق')).toEqual(['الشرقية']);
    expect(names('اسكندر')).toEqual(['الإسكندرية']);
    expect(names('رقية')).toEqual([]);
  });

  it('matches extra names such as the governorate capital', () => {
    expect(names('الزقازيق')).toEqual(['الشرقية']);
    expect(names('zag')).toEqual(['الشرقية']);
  });

  it('matches English names in any case', () => {
    expect(names('ALEX')).toEqual(['الإسكندرية']);
    expect(names('ile')).toEqual(['Île-de-France']);
  });

  it('needs every typed word to match', () => {
    expect(names('كفر الش')).toEqual(['كفر الشيخ']);
    expect(names('كفر اسكندر')).toEqual([]);
  });

  it('ignores diacritics and letter forms in the query', () => {
    expect(names('المِنْيَا')).toEqual(['المنيا']);
    expect(names('الشرقيه')).toEqual(['الشرقية']);
  });
});
