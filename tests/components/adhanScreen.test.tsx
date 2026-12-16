import React from 'react';
import { act, render, screen } from '@testing-library/react-native';
import { AdhanContent, ADHAN_PALETTES } from '../../src/adhan/AdhanScreen';
import { ADHAN_LINES } from '../../src/adhan/lines';
import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { buildPlan, type PlanEntry } from '../../src/adhan/plan';
import type { SavedLocation } from '../../src/location/location';
import { PRAYER_KEYS, type PrayerKey } from '../../src/prayer/times';
import { DEFAULT_SETTINGS } from '../../src/settings/settings';
import { ThemeProvider } from '../../src/theme/ThemeProvider';

const mockAdhan = TahaAdhan as unknown as typeof TahaAdhan & {
  __emit: (name: string, event: Record<string, string>) => void;
};
const getCurrentAdhan = TahaAdhan.getCurrentAdhan as jest.Mock;

const cairo: SavedLocation = {
  schemaVersion: 1,
  latitude: 30.0626,
  longitude: 31.2497,
  placeName: 'القاهرة',
  countryCode: 'EG',
  countryName: 'مصر',
  source: 'picker',
  savedAt: '2026-12-01T00:00:00.000Z',
};
// Tuesday 8 Dec 2026, 00:30 Cairo: the plan covers Wednesday to the next Tuesday, incl. Friday.
const plan = buildPlan(
  new Date('2026-12-07T22:30:00Z'),
  cairo,
  DEFAULT_SETTINGS,
);
const adhans = plan.filter(e => e.kind === 'adhan');
const first = (prayer: PrayerKey) =>
  adhans.find(e => e.prayer === prayer) as PlanEntry;
const friday = adhans.find(
  e => e.prayer === 'dhuhr' && e.screen?.name === 'الجمعة',
) as PlanEntry;

function playing(entry: PlanEntry | null, muted = false) {
  getCurrentAdhan.mockReturnValue(
    entry ? JSON.stringify({ entry, startedAt: entry.at, muted }) : null,
  );
}

async function show(appearance: 'light' | 'dark' = 'light') {
  await render(
    <ThemeProvider appearance={appearance}>
      <AdhanContent />
    </ThemeProvider>,
  );
}

afterEach(() => playing(null));

describe('adhan screen S15 (US1)', () => {
  it.each(PRAYER_KEYS)('shows everything of %s', async prayer => {
    const entry = first(prayer);
    const data = entry.screen!;
    playing(entry);
    await show();
    expect(screen.getByText(data.time, { exact: false })).toBeTruthy();
    expect(screen.getByText(data.suffix)).toBeTruthy();
    expect(screen.getByText(data.dateLine)).toBeTruthy();
    expect(screen.getByText('حان الآن موعد')).toBeTruthy();
    expect(screen.getByText(`صلاة ${data.name}`)).toBeTruthy();
    expect(screen.getByText(ADHAN_LINES[prayer].text)).toBeTruthy();
    if (ADHAN_LINES[prayer].source) {
      expect(screen.getByText(ADHAN_LINES[prayer].source!)).toBeTruthy();
    }
    expect(screen.getByText('القاهرة')).toBeTruthy();
    expect(screen.getByLabelText(`مسجد وقت صلاة ${data.name}`)).toBeTruthy();
  });

  it('says «صلاة الجمعة» on Friday at Dhuhr', async () => {
    playing(friday);
    await show();
    expect(screen.getByText('صلاة الجمعة')).toBeTruthy();
  });

  it('«إيقاف الأذان» stops the adhan', async () => {
    playing(first('asr'));
    await show();
    await act(async () => {});
    const { fireEvent } = require('@testing-library/react-native');
    fireEvent.press(screen.getByRole('button', { name: 'إيقاف الأذان' }));
    expect(TahaAdhan.stopAdhan).toHaveBeenCalled();
  });

  it('«كتم الصوت» mutes and the screen stays', async () => {
    const { fireEvent } = require('@testing-library/react-native');
    playing(first('maghrib'));
    await show();
    fireEvent.press(screen.getByRole('button', { name: 'كتم الصوت' }));
    expect(TahaAdhan.muteAdhan).toHaveBeenCalled();
    expect(screen.getByText('صلاة المغرب')).toBeTruthy();
  });

  it('renders nothing after the adhan ends', async () => {
    const entry = first('isha');
    playing(entry);
    await show();
    expect(screen.getByText('صلاة العشاء')).toBeTruthy();
    await act(async () => mockAdhan.__emit('onAdhanEnded', { id: entry.id }));
    expect(screen.queryByText('صلاة العشاء')).toBeNull();
  });

  it('renders nothing when no adhan is playing', async () => {
    playing(null);
    await show();
    expect(screen.queryByText('حان الآن موعد')).toBeNull();
  });

  it('uses the same colors in light and dark', async () => {
    playing(first('fajr'));
    await show('dark');
    expect(screen.getByText('صلاة الفجر')).toHaveStyle({
      color: ADHAN_PALETTES.fajr.accent,
    });
  });
});
