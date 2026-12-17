import { createMMKV } from 'react-native-mmkv';
import type { Period } from '../../src/adhkar/period';
import { countsOf, sebhaOf, sequenceOf } from '../../src/adhkar/record';
import {
  advanceSequence,
  countDhikr,
  getAdhkar,
  reloadForTests,
  resetDhikr,
  restartSequence,
  sebhaReset,
  sebhaSelect,
  sebhaTap,
  toggleFavorite,
} from '../../src/adhkar/store';

// T014 (data-model.md «State transitions», contracts/navigation.md «Store»).
const storage = createMMKV();
const P: Period = {
  dayStart: 1000,
  lastPrayer: { key: 'dhuhr', at: 5000 },
  defaultTab: 'morning',
  nextReset: 9000,
};
const NEXT_DAY: Period = {
  ...P,
  dayStart: 20000,
  lastPrayer: { key: 'fajr', at: 20000 },
};
const T = new Date(6000);
const T2 = new Date(21000);

beforeEach(() => {
  storage.remove('adhkar');
  reloadForTests();
});

describe('dhikr counters', () => {
  test('count to the item’s count, then stop; reset', () => {
    // 148 is «(سبع مرات)», count 7.
    const results = Array.from({ length: 8 }, () =>
      countDhikr('chapter', 148, T, P),
    );
    expect(results.slice(0, 6)).toEqual(Array(6).fill('counted'));
    expect(results[6]).toBe('completed');
    expect(results[7]).toBe('full');
    expect(countsOf(getAdhkar(), 'chapter', P)['148']).toBe(7);
    resetDhikr('chapter', 148, T, P);
    expect(countsOf(getAdhkar(), 'chapter', P)['148']).toBeUndefined();
  });

  test('«عامة» uses the item id and the count from Hisn', () => {
    // id 1 is dhikr 91 «سُبْحَانَ اللَّهِ وَبِحَمْدِهِ», count 100.
    expect(countDhikr('general', 1, T, P)).toBe('counted');
    expect(countsOf(getAdhkar(), 'general', P)).toEqual({ '1': 1 });
  });

  test('each place keeps its own counter', () => {
    countDhikr('morning', 91, T, P);
    countDhikr('morning', 91, T, P);
    countDhikr('chapter', 91, T, P);
    expect(countsOf(getAdhkar(), 'morning', P)['91']).toBe(2);
    expect(countsOf(getAdhkar(), 'chapter', P)['91']).toBe(1);
    expect(countsOf(getAdhkar(), 'evening', P)['91']).toBeUndefined();
  });

  test('a write after the reset starts from zeros', () => {
    countDhikr('morning', 91, T, P);
    countDhikr('morning', 92, T, P);
    countDhikr('morning', 91, T2, NEXT_DAY);
    expect(countsOf(getAdhkar(), 'morning', NEXT_DAY)).toEqual({ '91': 1 });
  });

  test('kept across a restart until the reset', () => {
    countDhikr('sleep', 99, T, P);
    reloadForTests();
    expect(countsOf(getAdhkar(), 'sleep', P)['99']).toBe(1);
    expect(countsOf(getAdhkar(), 'sleep', NEXT_DAY)).toEqual({});
  });
});

describe('sequences', () => {
  test('69: 33, 33, 33, 1 then done; every tap adds to the sebha total', () => {
    const out: string[] = [];
    for (let i = 0; i < 100; i++)
      out.push(advanceSequence('afterPrayer:69', T, P));
    expect(out[31]).toBe('counted');
    expect(out[32]).toBe('step');
    expect(out[65]).toBe('step');
    expect(out[98]).toBe('step');
    expect(out[99]).toBe('done');
    expect(sequenceOf(getAdhkar(), 'afterPrayer:69', P)).toEqual({
      step: 4,
      count: 0,
    });
    expect(advanceSequence('afterPrayer:69', T, P)).toBe('done');
    expect(sebhaOf(getAdhkar(), P).total).toBe(100);
    // Places are independent.
    expect(sequenceOf(getAdhkar(), 'chapter:69', P)).toEqual({
      step: 0,
      count: 0,
    });
  });

  test('106: 33, 33, 34; «ابدأ من الأول»', () => {
    for (let i = 0; i < 99; i++) advanceSequence('sleep:106', T, P);
    expect(sequenceOf(getAdhkar(), 'sleep:106', P)).toEqual({
      step: 2,
      count: 33,
    });
    expect(advanceSequence('sleep:106', T, P)).toBe('done');
    restartSequence('sleep:106', T);
    expect(sequenceOf(getAdhkar(), 'sleep:106', P)).toEqual({
      step: 0,
      count: 0,
    });
  });

  test('«بعد الصلاة» resets at the next prayer', () => {
    advanceSequence('afterPrayer:69', T, P);
    const asr: Period = { ...P, lastPrayer: { key: 'asr', at: 7000 } };
    expect(sequenceOf(getAdhkar(), 'afterPrayer:69', asr)).toEqual({
      step: 0,
      count: 0,
    });
  });
});

describe('sebha', () => {
  test('40 taps → 7, one round, total 40', () => {
    const out = Array.from({ length: 40 }, () => sebhaTap(T, P));
    expect(out.filter(r => r === 'round')).toHaveLength(1);
    expect(out[32]).toBe('round');
    const s = sebhaOf(getAdhkar(), P);
    expect(s.counts[0]).toBe(7);
    expect(s.total).toBe(40);
  });

  test('per-dhikr counters, «تصفير» keeps the total, reset at Fajr', () => {
    for (let i = 0; i < 7; i++) sebhaTap(T, P);
    sebhaSelect(1, T, P);
    for (let i = 0; i < 5; i++) sebhaTap(T, P);
    sebhaSelect(0, T, P);
    expect(sebhaOf(getAdhkar(), P).counts).toEqual([7, 5, 0, 0]);
    sebhaReset(T, P);
    const s = sebhaOf(getAdhkar(), P);
    expect(s.counts).toEqual([0, 5, 0, 0]);
    expect(s.total).toBe(12);
    const next = sebhaOf(getAdhkar(), NEXT_DAY);
    expect(next.total).toBe(0);
    expect(next.counts).toEqual([0, 0, 0, 0]);
  });
});

describe('favorites', () => {
  test('newest first, one per dhikr, toggle off', () => {
    expect(toggleFavorite(148, new Date(1))).toBe('added');
    expect(toggleFavorite(75, new Date(2))).toBe('added');
    expect(getAdhkar().favorites.map(f => f.number)).toEqual([75, 148]);
    expect(toggleFavorite(148, new Date(3))).toBe('removed');
    expect(getAdhkar().favorites.map(f => f.number)).toEqual([75]);
    reloadForTests();
    expect(getAdhkar().favorites.map(f => f.number)).toEqual([75]);
  });
});
