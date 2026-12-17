import file from './data/adhkar.json';

/**
 * Typed access to the generated `adhkar.json` (specs/006-adhkar/data-model.md «Generated»).
 * Screens read adhkar text only from here; nothing in code holds or changes it (constitution II).
 */
export type Dhikr = {
  number: number;
  chapter: number;
  text: string;
  count: number;
  reference: string;
};
export type Chapter = { number: number; name: string; adhkar: number[] };
export type Group = { name: string; chapters: number[] };
export type Chip = { label: string; chapter: number };
export type GeneralItem = {
  id: number;
  text: string;
  hisnNumber: number;
  count: number;
  /** Feature 7: the reminder type (S16 switches). */
  type: 'general' | 'tasbih' | 'istighfar' | 'salawat';
};
export type SebhaPhrase = { text: string; from: number };
export type SequenceStep = { text: string; target: number };
export type Sequence = { title: string; line: string; steps: SequenceStep[] };
export type PrayerOnly = { prayers: string[]; label: string };

export type ListKey =
  | 'morning'
  | 'evening'
  | 'afterPrayer'
  | 'sleep'
  | 'general';
export const LIST_KEYS: readonly ListKey[] = [
  'morning',
  'evening',
  'afterPrayer',
  'sleep',
  'general',
];

/** The two dhikr numbers counted in the sebha's order mode (FR-008). */
export type SequenceNumber = 69 | 106;
export type SequencePlace =
  | 'afterPrayer:69'
  | 'sleep:106'
  | 'chapter:69'
  | 'chapter:106';

type File = {
  adhkar: Dhikr[];
  chapters: Chapter[];
  groups: Group[];
  chips: Chip[];
  lists: Record<Exclude<ListKey, 'general'>, number[]>;
  general: GeneralItem[];
  prayerOnly: Record<string, PrayerOnly>;
  sebha: { free: SebhaPhrase[]; sequences: Record<string, Sequence> };
};

const data = file as unknown as File;

export const TOTAL_CHAPTERS = data.chapters.length;
export const TOTAL_ADHKAR = data.adhkar.length;
export const groups: readonly Group[] = data.groups;
export const chips: readonly Chip[] = data.chips;
export const general: readonly GeneralItem[] = data.general;
export const sebhaFree: readonly SebhaPhrase[] = data.sebha.free;

export function dhikr(n: number): Dhikr {
  const d = data.adhkar[n - 1];
  if (!d) throw new Error(`No dhikr ${n}`);
  return d;
}

export function chapter(n: number): Chapter {
  const c = data.chapters[n - 1];
  if (!c) throw new Error(`No chapter ${n}`);
  return c;
}

/** The next chapter, or null after 132 (FR-018). */
export function nextChapter(n: number): Chapter | null {
  return data.chapters[n] ?? null;
}

/** Dhikr numbers of a list in the book's order («عامة» uses `general`). */
export function listAdhkar(
  key: Exclude<ListKey, 'general'>,
): readonly number[] {
  return data.lists[key];
}

export function generalItem(id: number): GeneralItem | undefined {
  return data.general.find(g => g.id === id);
}

export function sequence(n: number): Sequence | null {
  return data.sebha.sequences[String(n)] ?? null;
}

export function isSequence(n: number): n is SequenceNumber {
  return sequence(n) !== null;
}

/** 72 and 73: only after some prayers (FR-009). */
export function prayerOnly(n: number): PrayerOnly | null {
  return data.prayerOnly[String(n)] ?? null;
}

export function sequenceNumberOf(place: SequencePlace): SequenceNumber {
  return place.endsWith(':69') ? 69 : 106;
}
