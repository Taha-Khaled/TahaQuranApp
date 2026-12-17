import fs from 'fs';
import path from 'path';
import { buildPlan } from '../../src/adhan/plan';
import type { SavedLocation } from '../../src/location/location';
import { buildAdhkarPlan } from '../../src/reminders/plan';
import {
  DEFAULT_SETTINGS,
  type AppSettings,
} from '../../src/settings/settings';

const cairo: SavedLocation = {
  schemaVersion: 1,
  latitude: 30.0444,
  longitude: 31.2357,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
  savedAt: '2026-12-01T00:00:00.000Z',
};
const reminders = JSON.parse(
  fs.readFileSync(
    path.join(__dirname, '..', '..', 'data', 'azkar_notifications.json'),
    'utf8',
  ),
) as { items: { id: number; text: string; hisn_number: number }[] };

const WED_1PM = new Date(2026, 11, 16, 13, 0);
const DAY = 24 * 60 * 60 * 1000;
const s = (
  patch: Partial<AppSettings['adhkarReminders']> = {},
): AppSettings => ({
  ...DEFAULT_SETTINGS,
  adhkarReminders: { ...DEFAULT_SETTINGS.adhkarReminders, ...patch },
});

describe('buildAdhkarPlan', () => {
  const plan = buildAdhkarPlan(WED_1PM, cairo, s(), null);

  it('plans today and tomorrow only, after now', () => {
    expect(plan.every(e => e.at > WED_1PM.getTime())).toBe(true);
    expect(plan.every(e => e.at < WED_1PM.getTime() + 2 * DAY)).toBe(true);
    // Today after 13:00: evening, 15:00, 20:00; tomorrow: morning, 10, 15, evening, 20.
    expect(plan).toHaveLength(8);
  });

  it('entries are adhkar entries with no prayer and unique ids', () => {
    expect(plan.every(e => e.kind === 'adhkar' && e.prayer === undefined)).toBe(
      true,
    );
    expect(new Set(plan.map(e => e.id)).size).toBe(plan.length);
    expect(plan.every(e => /^adhkar-\d{8}-\d{4}-[mes]$/.test(e.id))).toBe(true);
  });

  it('morning and evening titles, lines and targets', () => {
    const morning = plan.find(e => e.open === 'adhkar:morning')!;
    const evening = plan.find(e => e.open === 'adhkar:evening')!;
    expect(morning.title).toBe('أذكار الصباح');
    expect(morning.body).toBe('٢٣ ذكر');
    expect(evening.title).toBe('أذكار المساء');
    expect(evening.body).toBe('٢١ ذكر');
  });

  it('short reminders: text byte-equal to the reminder list, «حصن المسلم · N»', () => {
    const shorts = plan.filter(e => e.reminderId !== undefined);
    expect(shorts.map(e => e.reminderId)).toEqual([1, 2, 3, 4, 5]);
    for (const e of shorts) {
      const item = reminders.items.find(i => i.id === e.reminderId)!;
      expect(e.title).toBe(item.text);
      expect(e.body).toBe(
        `حصن المسلم · ${String(item.hisn_number).replace(
          /\d/g,
          d => '٠١٢٣٤٥٦٧٨٩'[Number(d)]!,
        )}`,
      );
      expect(e.open).toBe(`adhkar:general:${item.id}`);
    }
  });

  it('goes on from the last shown reminder', () => {
    const next = buildAdhkarPlan(WED_1PM, cairo, s(), 7);
    expect(next.filter(e => e.reminderId).map(e => e.reminderId)).toEqual([
      8, 9, 10, 11, 12,
    ]);
  });

  it('ids are stable between two builds', () => {
    expect(buildAdhkarPlan(WED_1PM, cairo, s(), null).map(e => e.id)).toEqual(
      plan.map(e => e.id),
    );
  });

  it('nothing without a city or with the switch off', () => {
    expect(buildAdhkarPlan(WED_1PM, null, s(), null)).toEqual([]);
    expect(
      buildAdhkarPlan(WED_1PM, cairo, s({ enabled: false }), null),
    ).toEqual([]);
  });

  it('does not change the adhan plan', () => {
    expect(buildPlan(WED_1PM, cairo, s({ frequency: 'hourly' }))).toEqual(
      buildPlan(WED_1PM, cairo, DEFAULT_SETTINGS),
    );
  });
});
