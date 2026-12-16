import type { Period } from '../../src/adhkar/period';
import {
  countsOf,
  isCurrent,
  parseRecord,
  periodStart,
  sebhaOf,
  sequenceOf,
} from '../../src/adhkar/record';

// T013 (data-model.md «User data», research R4).
const P: Period = {
  dayStart: 1000,
  lastPrayer: { key: 'dhuhr', at: 5000 },
  defaultTab: 'morning',
  nextReset: 9000,
};

describe('parseRecord', () => {
  test.each([undefined, 'nope', '[]', 'null', '42', '{"lists":7}'])(
    'defaults for %s',
    raw => {
      expect(parseRecord(raw)).toEqual({
        lists: {},
        chapters: null,
        sequences: {},
        sebha: null,
        favorites: [],
      });
    },
  );

  test('drops broken values, keeps good ones', () => {
    const r = parseRecord(
      JSON.stringify({
        lists: {
          morning: { changedAt: 2000, counts: { '75': 1, x: 2, '76': -1 } },
          evening: { changedAt: 'late', counts: {} },
          nope: { changedAt: 1, counts: {} },
        },
        chapters: { changedAt: 3000, counts: { '148': 2 } },
        sequences: {
          'afterPrayer:69': { changedAt: 6000, step: 2, count: 4 },
          'sleep:106': { changedAt: 6000, step: -1, count: 0 },
        },
        sebha: {
          changedAt: 2000,
          selected: 9,
          counts: [5, 40, 'a'],
          total: 45,
        },
        favorites: [
          { number: 148, addedAt: 1 },
          { number: 148, addedAt: 5 },
          { number: 999, addedAt: 2 },
          { number: 75, addedAt: 3 },
        ],
      }),
    );
    expect(r.lists).toEqual({
      morning: { changedAt: 2000, counts: { '75': 1 } },
    });
    expect(r.chapters).toEqual({ changedAt: 3000, counts: { '148': 2 } });
    expect(r.sequences).toEqual({
      'afterPrayer:69': { changedAt: 6000, step: 2, count: 4 },
    });
    expect(r.sebha).toEqual({
      changedAt: 2000,
      selected: 0,
      counts: [5, 0, 0, 0],
      total: 45,
    });
    expect(r.favorites).toEqual([
      { number: 75, addedAt: 3 },
      { number: 148, addedAt: 1 },
    ]);
  });
});

describe('validity', () => {
  test('«بعد الصلاة» starts at the last prayer, the rest at Fajr', () => {
    expect(periodStart('afterPrayer', P)).toBe(5000);
    expect(periodStart('afterPrayer:69', P)).toBe(5000);
    for (const place of [
      'morning',
      'evening',
      'sleep',
      'general',
      'chapter',
      'sleep:106',
      'chapter:69',
      'sebha',
    ] as const)
      expect(periodStart(place, P)).toBe(1000);
  });

  test('a set is current from its period start on', () => {
    expect(isCurrent({ changedAt: 1000 }, 1000)).toBe(true);
    expect(isCurrent({ changedAt: 999 }, 1000)).toBe(false);
    expect(isCurrent(null, 0)).toBe(false);
  });

  test('expired sets read as zeros; places are independent', () => {
    const r = parseRecord(
      JSON.stringify({
        lists: {
          morning: { changedAt: 2000, counts: { '91': 3 } },
          afterPrayer: { changedAt: 4000, counts: { '66': 1 } },
        },
        chapters: { changedAt: 500, counts: { '91': 5 } },
        sequences: { 'afterPrayer:69': { changedAt: 4000, step: 3, count: 0 } },
        sebha: { changedAt: 900, selected: 2, counts: [1, 2, 3, 4], total: 10 },
      }),
    );
    expect(countsOf(r, 'morning', P)).toEqual({ '91': 3 });
    expect(countsOf(r, 'afterPrayer', P)).toEqual({});
    expect(countsOf(r, 'chapter', P)).toEqual({});
    expect(countsOf(r, 'evening', P)).toEqual({});
    expect(sequenceOf(r, 'afterPrayer:69', P)).toEqual({ step: 0, count: 0 });
    const sebha = sebhaOf(r, P);
    expect(sebha.counts).toEqual([0, 0, 0, 0]);
    expect(sebha.total).toBe(0);
    expect(sebha.selected).toBe(2);
  });
});
