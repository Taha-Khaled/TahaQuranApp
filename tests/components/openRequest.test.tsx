import TahaAdhan from '../../src/adhan/NativeTahaAdhan';
import { listenToOpenRequests, openTarget } from '../../src/adhan/openRequests';
import * as store from '../../src/location/store';

const mockAdhan = TahaAdhan as unknown as {
  __emit: (name: string, event: Record<string, string>) => void;
};

function fakeNavigation() {
  return { isReady: () => true, navigate: jest.fn() } as unknown as Parameters<
    typeof openTarget
  >[0] & { navigate: jest.Mock };
}

const PRAYER_TIMES = [
  'Tabs',
  { screen: 'Prayer', params: { screen: 'PrayerTimes' } },
];

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(store, 'getSavedLocation').mockReturnValue({
    schemaVersion: 1,
    latitude: 30.0626,
    longitude: 31.2497,
    placeName: 'القاهرة',
    countryCode: 'EG',
    countryName: 'مصر',
    source: 'picker',
    savedAt: '2026-12-01T00:00:00.000Z',
  });
});

describe('opening «المواقيت» from a notification (US5)', () => {
  it('takes a request left from the start', () => {
    (TahaAdhan.takeOpenRequest as jest.Mock).mockReturnValueOnce('prayer');
    const navigation = fakeNavigation();
    const stop = listenToOpenRequests(navigation);
    expect(navigation.navigate).toHaveBeenCalledWith(...PRAYER_TIMES);
    stop();
  });

  it('follows a request while the app is open', () => {
    const navigation = fakeNavigation();
    const stop = listenToOpenRequests(navigation);
    expect(navigation.navigate).not.toHaveBeenCalled();
    mockAdhan.__emit('onOpenRequest', { target: 'prayer' });
    expect(navigation.navigate).toHaveBeenCalledWith(...PRAYER_TIMES);
    stop();
  });

  it('opens «الصباح» and «المساء» from their reminders (feature 7)', () => {
    const navigation = fakeNavigation();
    openTarget(navigation, 'adhkar:morning');
    expect(navigation.navigate).toHaveBeenLastCalledWith('Tabs', {
      screen: 'Adhkar',
      params: { screen: 'Adhkar', params: { tab: 'morning' } },
    });
    openTarget(navigation, 'adhkar:evening');
    expect(navigation.navigate).toHaveBeenLastCalledWith('Tabs', {
      screen: 'Adhkar',
      params: { screen: 'Adhkar', params: { tab: 'evening' } },
    });
  });

  it('opens «عامة» at the dhikr of a short reminder (feature 7)', () => {
    const navigation = fakeNavigation();
    const stop = listenToOpenRequests(navigation);
    mockAdhan.__emit('onOpenRequest', { target: 'adhkar:general:12' });
    expect(navigation.navigate).toHaveBeenCalledWith('Tabs', {
      screen: 'Adhkar',
      params: { screen: 'Adhkar', params: { tab: 'general', focus: 12 } },
    });
    stop();
  });

  it.each(['adhkar:general:99', 'adhkar:general:x', 'adhkar:night', 'other'])(
    'ignores an unknown target %s',
    target => {
      const navigation = fakeNavigation();
      openTarget(navigation, target);
      expect(navigation.navigate).not.toHaveBeenCalled();
    },
  );

  it('is ignored during first run', () => {
    jest.spyOn(store, 'getSavedLocation').mockReturnValue(null);
    const navigation = fakeNavigation();
    openTarget(navigation, 'prayer');
    expect(navigation.navigate).not.toHaveBeenCalled();
  });
});
